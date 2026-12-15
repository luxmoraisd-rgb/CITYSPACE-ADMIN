package app.dto;

import lombok.*;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ActiveOfferSummaryDto {
    private long activeOffers;
    private long offersUsed;
    private long totalRedemptions;
    private BigDecimal totalDiscountAmount;
    private BigDecimal averagePerRedemption;
    private BigDecimal averageDiscount;
    private long expiringSoon;
}
