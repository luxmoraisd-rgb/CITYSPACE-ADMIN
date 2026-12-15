
package app.controller;

import app.dto.VendorListRequest;
import app.dto.*;
import app.service.VendorListService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/vendor-list")
public class VendorListController {

    private final VendorListService service;

    public VendorListController(VendorListService service) {
        this.service = service;
    }

    @GetMapping
    public VendorListResponse list(
            @RequestParam(name = "search", defaultValue = "") String search,
            @RequestParam(name = "status", defaultValue = "ALL") String status,
            @RequestParam(name = "category", defaultValue = "ALL") String category,
            @RequestParam(name = "city", defaultValue = "ALL") String city,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size,
            @RequestParam(name = "sort", defaultValue = "NEWEST") String sort) {

        return service.list(
                new VendorListRequest(
                        search, status, category, city, page, size, sort));
    }

    @GetMapping("/{vendorId}")
    public VendorItemDto view(
            @PathVariable("vendorId") String vendorId) {

        return service.view(vendorId);
    }
}
