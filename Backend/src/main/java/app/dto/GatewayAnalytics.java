package app.dto;

import java.math.BigDecimal;
import lombok.Data;

@Data
public class GatewayAnalytics {

    private String paymentGateway;

    private Long transactionCount;

    private BigDecimal totalAmount;

    private BigDecimal percentage;
}