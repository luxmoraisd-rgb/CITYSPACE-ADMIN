package app.service.impl;

import app.dao.ActiveOfferDao;
import app.dto.ActiveOfferRequest;
import app.dto.*;
import app.service.ActiveOfferService;
import java.time.*;
import java.util.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class ActiveOfferServiceImpl implements ActiveOfferService {
    @Autowired
    private ActiveOfferDao dao;

    private Map<String,Object> params(int days, LocalDateTime now) {
        if (days != 7 && days != 30 && days != 90) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "days must be 7, 30 or 90");
        }
        Map<String,Object> p = new HashMap<>();
        p.put("asOf", now);
        p.put("since", now.toLocalDate().minusDays(days - 1L).atStartOfDay());
        p.put("expiryCutoff", now.toLocalDate().plusDays(6).atStartOfDay());
        return p;
    }

    @Override
    public ActiveOfferDashboardResponse dashboard(int days) {
        LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Kolkata"));
        var p = params(days, now);
        return new ActiveOfferDashboardResponse(days, now, dao.summary(p), dao.types(p),
                dao.levels(p), dao.top(p));
    }

    @Override
    public ActiveOfferListResponse list(ActiveOfferRequest request) {
        int page = request.getPage(), size = request.getSize();
        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "page >= 0 and size 1 to 100 required");
        }
        LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Kolkata"));
        var p = params(request.getDays(), now);
        p.put("limitRows", size);
        p.put("skipRows", (long) page * size);
        long total = dao.count(p);
        return new ActiveOfferListResponse(request.getDays(), now, dao.page(p), page, size,
                total, (total + size - 1) / size);
    }
}
