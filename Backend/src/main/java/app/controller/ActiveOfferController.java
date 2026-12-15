package app.controller;

import app.dto.ActiveOfferRequest;
import app.dto.*;
import app.service.ActiveOfferService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/active-offers")
public class ActiveOfferController {
    @Autowired
    private ActiveOfferService service;

    @GetMapping("/dashboard")
    public ActiveOfferDashboardResponse dashboard(@RequestParam(name="days", defaultValue="30") int days) {
        return service.dashboard(days);
    }

    @GetMapping
    public ActiveOfferListResponse list(
            @RequestParam(name="days", defaultValue="30") int days,
            @RequestParam(name="page", defaultValue="0") int page,
            @RequestParam(name="size", defaultValue="12") int size) {
        return service.list(new ActiveOfferRequest(days, page, size));
    }
}
