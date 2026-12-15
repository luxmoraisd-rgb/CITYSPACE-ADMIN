package app.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CouponRequest {

    @NotBlank(message = "Coupon code is mandatory")
    @Pattern(
        regexp = "^[A-Za-z0-9]{4,20}$",
        message = "Coupon code must contain 4 to 20 letters or numbers"
    )
    private String couponCode;

    @NotBlank(message = "Coupon name is mandatory")
    @Size(max = 255)
    private String couponName;

    @NotBlank(message = "Coupon type is mandatory")
    private String couponType;

    @Size(max = 255)
    private String companyName;

    @Size(max = 255)
    private String description;

    private String couponStatus;

    @NotBlank(message = "Discount type is mandatory")
    private String discountType;

    @NotNull(message = "Discount value is mandatory")
    @DecimalMin(value = "0.01")
    @Digits(integer = 8, fraction = 2)
    private BigDecimal discountValue;

    @NotNull(message = "Valid from date is mandatory")
    private LocalDateTime validFrom;

    @NotNull(message = "Expiry date is mandatory")
    @FutureOrPresent(message = "Expiry date cannot be in the past")
    private LocalDateTime validUntil;

    @Min(value = 1, message = "Usage limit must be greater than zero")
    private Integer usageLimit;

    @NotBlank(message = "Applicability is mandatory")
    private String applicability;

    private String createdBy;
}