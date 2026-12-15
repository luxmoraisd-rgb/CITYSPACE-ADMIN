
package app.dto;

import java.math.BigDecimal;

import lombok.Data;

@Data
public class PaymentRequest {

    private String bookingId;
    private String userId;
    private BigDecimal amount;

    
}
