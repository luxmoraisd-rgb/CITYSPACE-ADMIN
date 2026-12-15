package app.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import lombok.Data;

@Data
public class SuccessfulPaymentTrend {

    private String period;

    private LocalDate periodStart;

    private LocalDate periodEnd;

    private Long successfulPayments;

    private BigDecimal totalAmountReceived;

    private Long previousSuccessfulPayments;

    private BigDecimal previousTotalAmountReceived;

    private BigDecimal paymentCountGrowth;

    private BigDecimal amountGrowth;
}