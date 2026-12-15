
package app.service;

import java.time.LocalDate;
import java.util.List;

import app.dto.CouponCheckResponse;
import app.dto.CouponRequest;
import app.dto.CouponUpdateRequest;
import app.dto.CouponResponse;
import app.dto.CouponSummaryResponse;

public interface CouponManagementService {

    String createCoupon(CouponRequest request, String adminId);

    List<CouponResponse> getAllCoupons(
            String search,
            String couponCode,
            String couponName,
            String couponType,
            String couponStatus,
            String discountType,
            LocalDate fromDate,
            LocalDate toDate);

    CouponResponse getCouponsById(Long couponId);

    CouponResponse updateCoupon(
            Long couponId,
            CouponUpdateRequest request,
            String adminId);

    String updateCouponStatus(
            Long couponId,
            String status,
            String adminId);

    boolean deleteCoupon(Long couponId, String adminId);

    CouponSummaryResponse getCouponSummary();

    CouponCheckResponse checkCouponCode(String couponCode);

    String generateCouponCode(int length);
}
