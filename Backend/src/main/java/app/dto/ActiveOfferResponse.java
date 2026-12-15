package app.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ActiveOfferResponse {
    private long id;
    private String name;
    private String code;
    private String type;
    private String discountType;
    private BigDecimal discountValue;
    private String discount;
    private LocalDateTime validUntil;
    private long expiryDays;
    private String status;
    private long redeemed;
}
