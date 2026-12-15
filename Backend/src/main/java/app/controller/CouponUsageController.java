package app.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Profile;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import app.dto.*;
import app.service.CouponUsageService;
import app.exception.GlobalExceptionHandler.BadRequestException;
import app.exception.GlobalExceptionHandler.UnauthorizedException;

@RestController
@Profile("local")
@RequestMapping("/api")
public class CouponUsageController {

    @Autowired
    private CouponUsageService couponUsageService;

    // GET COUPON USAGE DETAILS

    @GetMapping("/admin/coupons/{couponId}/usage")
    public ResponseEntity<ApiResponseDto<CouponUsageDTO>>
            getCouponUsage(

                    @PathVariable("couponId") Long couponId) {

        validateCouponId(couponId);

        CouponUsageDTO response =
                couponUsageService.getCouponUsage(couponId);

        return ResponseEntity.ok(ApiResponseDto.success(
                200,
                "Coupon usage details fetched successfully",
                response));
    }

    // UPDATE COUPON USAGE LIMITS

    @PutMapping("/admin/coupons/{couponId}/usage-limits")
    public ResponseEntity<ApiResponseDto<CouponUsageDTO>>
            updateCouponUsageLimits(

                    @PathVariable("couponId") Long couponId,
                    @Valid @RequestBody CouponUsageLimitRequestDTO request,
                    @RequestHeader("adminId") String adminId) {

        validateCouponId(couponId);
        validateAdminId(adminId);

        CouponUsageDTO response =
                couponUsageService.updateCouponUsageLimits(
                        couponId,
                        request,
                        adminId);

        return ResponseEntity.ok(ApiResponseDto.success(
                200,
                "Coupon usage limits updated successfully",
                response));
    }

    // GET COUPON REDEMPTION HISTORY

    @GetMapping("/admin/coupons/{couponId}/redemptions")
    public ResponseEntity<ApiResponseDto<List<RedemptionResponseDTO>>>
            getCouponRedemptions(

                    @PathVariable("couponId") Long couponId) {

        validateCouponId(couponId);

        List<RedemptionResponseDTO> response =
                couponUsageService.getCouponRedemptions(couponId);

        return ResponseEntity.ok(ApiResponseDto.success(
                200,
                "Coupon redemption history fetched successfully",
                response));
    }

    // VALIDATE COUPON

    @PostMapping("/coupons/validate")
    public ResponseEntity<ApiResponseDto<CouponValidationResponseDTO>>
            validateCoupon(

                    @Valid @RequestBody
                    CouponValidationRequestDTO request,

                    Principal principal) {

        String userId = getAuthenticatedUserId(principal);

        CouponValidationResponseDTO response =
                couponUsageService.validateCoupon(
                        request,
                        userId);

        return ResponseEntity.ok(ApiResponseDto.success(
                200,
                "Coupon validation completed",
                response));
    }

    // APPLY COUPON

    @PostMapping("/coupons/apply")
    public ResponseEntity<ApiResponseDto<RedemptionResponseDTO>>
            applyCoupon(

                    @Valid @RequestBody
                    CouponApplyRequestDTO request,

                    Principal principal) {

        String userId = getAuthenticatedUserId(principal);

        RedemptionResponseDTO response =
                couponUsageService.applyCoupon(
                        request,
                        userId);

        return ResponseEntity.ok(ApiResponseDto.success(
                200,
                "Coupon reserved successfully",
                response));
    }

    // RELEASE COUPON

    @PostMapping("/coupons/release")
    public ResponseEntity<ApiResponseDto<RedemptionResponseDTO>>
            releaseCoupon(

                    @Valid @RequestBody
                    CouponReleaseRequestDTO request,

                    Principal principal) {

        String userId = getAuthenticatedUserId(principal);

        RedemptionResponseDTO response =
                couponUsageService.releaseCoupon(
                        request,
                        userId);

        return ResponseEntity.ok(ApiResponseDto.success(
                200,
                "Coupon released successfully",
                response));
    }

    // VALIDATE COUPON ID

    private void validateCouponId(Long couponId) {

        if (couponId == null || couponId <= 0) {

            throw new BadRequestException(
                    "Coupon ID must be greater than zero");
        }
    }

    // VALIDATE ADMIN ID

    private void validateAdminId(String adminId) {

        if (adminId == null || adminId.isBlank()) {

            throw new BadRequestException(
                    "Admin ID is required");
        }
    }

    // GET AUTHENTICATED USER ID

    private String getAuthenticatedUserId(Principal principal) {

        if (principal == null ||
                principal.getName() == null ||
                principal.getName().isBlank()) {

            throw new UnauthorizedException(
                    "User authentication required");
        }

        return principal.getName();
    }
}