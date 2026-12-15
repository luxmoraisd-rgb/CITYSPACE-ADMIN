package app.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Profile;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import app.dto.*;
import app.service.CouponManagementService;

@RestController
@Profile("local")

@RequestMapping("/api/admin/coupons")
public class CouponManagementController {

    @Autowired
    private CouponManagementService couponManagementService;

    // GET ALL COUPONS

    @GetMapping
    public ResponseEntity<List<CouponResponse>>
            getAllCoupons(

            @RequestParam(value = "search", required = false)
            String search,

            @RequestParam(value = "couponCode", required = false)
            String couponCode,

            @RequestParam(value = "couponName", required = false)
            String couponName,

            @RequestParam(value = "couponType", required = false)
            String couponType,

            @RequestParam(value = "couponStatus", required = false)
            String couponStatus,

            @RequestParam(value = "discountType", required = false)
            String discountType,

            @RequestParam(value = "fromDate", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate fromDate,

            @RequestParam(value = "toDate", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate toDate) {

        return ResponseEntity.ok(
                couponManagementService.getAllCoupons(
                        search,
                        couponCode,
                        couponName,
                        couponType,
                        couponStatus,
                        discountType,
                        fromDate,
                        toDate));
    }

    // GET COUPON BY ID

    @GetMapping("/{couponId}")
    public ResponseEntity<CouponResponse>
            getCouponsById(

            @PathVariable("couponId") Long couponId) {

        return ResponseEntity.ok(
                couponManagementService.getCouponsById(
                        couponId));
    }

    // CREATE COUPON

    @PostMapping
    public ResponseEntity<String> createCoupon(

            @Valid @RequestBody CouponRequest request,

            @RequestHeader("adminId") String adminId) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                    couponManagementService.createCoupon(
                            request,
                            adminId));
    }

    // UPDATE COUPON

 // UPDATE COUPON

    @PutMapping("/{couponId}")
    public ResponseEntity<CouponResponse> updateCoupon(

            @PathVariable("couponId") Long couponId,

            @Valid @RequestBody CouponUpdateRequest request,

            @RequestHeader("adminId") String adminId) {

        return ResponseEntity.ok(
                couponManagementService.updateCoupon(
                        couponId,
                        request,
                        adminId));
    }

    // UPDATE COUPON STATUS

    @PatchMapping("/{couponId}/status")
    public ResponseEntity<String> updateCouponStatus(

            @PathVariable("couponId") Long couponId,

            @RequestParam("status") String status,

            @RequestHeader("adminId") String adminId) {

        return ResponseEntity.ok(
                couponManagementService.updateCouponStatus(
                        couponId,
                        status,
                        adminId));
    }

    // DELETE COUPON

    @DeleteMapping("/{couponId}")
    public ResponseEntity<String> deleteCoupon(

            @PathVariable("couponId") Long couponId,

            @RequestHeader("adminId") String adminId) {

        boolean deleted =
                couponManagementService.deleteCoupon(
                        couponId,
                        adminId);

        if (deleted) {

            return ResponseEntity.ok(
                    "Coupon deleted successfully");
        }

        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body("Coupon not found");
    }

    // GET COUPON SUMMARY

    @GetMapping("/summary")
    public ResponseEntity<CouponSummaryResponse>
            getCouponSummary() {

        return ResponseEntity.ok(
                couponManagementService.getCouponSummary());
    }

    // CHECK COUPON CODE

    @GetMapping("/check-code")
    public ResponseEntity<CouponCheckResponse>
            checkCouponCode(

            @RequestParam("couponCode") String couponCode) {

        return ResponseEntity.ok(
                couponManagementService.checkCouponCode(
                        couponCode));
    }

    // GENERATE COUPON CODE

    @GetMapping("/generate-code")
    public ResponseEntity<CouponGenerateResponse>
            generateCouponCode(

            @RequestParam(
                value = "length",
                defaultValue = "8")
            int length) {

        String couponCode =
                couponManagementService.generateCouponCode(
                        length);

        CouponGenerateResponse response =
                new CouponGenerateResponse();

        response.setCouponCode(couponCode);

        response.setMessage(
                "Coupon code generated successfully");

        return ResponseEntity.ok(response);
    }
}