package app.service.impl;

import app.dto.VendorListRequest;
import app.dto.*;
import app.dao.VendorListDao;
import app.service.VendorListService;
import app.enums.VendorAccountStatus;
import java.util.Locale;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class VendorListServiceImpl implements VendorListService {
	private final VendorListDao dao;

	public VendorListServiceImpl(VendorListDao dao) {
		this.dao = dao;
	}

	private String filter(String s) {
		return "ALL".equalsIgnoreCase(s.trim()) ? "" : s.trim();
	}

	@Override
	public VendorListResponse list(VendorListRequest request) {
		String search = request.getSearch(), status = request.getStatus(), sort = request.getSort();
		int page = request.getPage(), size = request.getSize();
		status = filter(status).toUpperCase(Locale.ROOT);
		if ("PENDING".equals(status))
			status = VendorAccountStatus.PENDING_VERIFICATION.name();
		sort = sort.trim().toUpperCase(Locale.ROOT);
		if (page < 0 || size < 1 || size > 100 || search.length() > 254
				|| !Set.of("", "ACTIVE", "PENDING_VERIFICATION", "BLOCKED").contains(status)
				|| !Set.of("NEWEST", "OLDEST").contains(sort)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid vendor list parameters");
		}
		VendorListRequest query = new VendorListRequest(search.trim(), status, filter(request.getCategory()),
				filter(request.getCity()), page, size, sort);
		long total = dao.count(query);
		return new VendorListResponse(dao.summary(), dao.options(), dao.page(query), page, size, total,
				(total + size - 1) / size);
	}

	@Override
	public VendorItemDto view(String vendorId) {
		return dao.find(vendorId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vendor not found"));
	}
}
