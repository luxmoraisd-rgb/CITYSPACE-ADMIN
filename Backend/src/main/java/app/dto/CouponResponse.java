package app.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.Data;

@Data
public class CouponResponse {

    private Long couponId;

    private Long campaignId;

    private String couponCode;

    private String couponName;

    private String couponType;

    private String companyName;

    private String description;

    private String discountType;

    private BigDecimal discountValue;

    private LocalDateTime validFrom;

    private LocalDateTime validUntil;

    private Integer usageLimit;

    private Integer totalUsage;

    private Integer remainingUsage;

    private String couponStatus;

    private String applicability;

    private Boolean enabled;

    private String createdBy;

    private String updatedBy;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}