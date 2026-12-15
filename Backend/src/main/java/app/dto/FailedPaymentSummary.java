package app.dto;

import java.math.BigDecimal;
import lombok.Data;

@Data
public class FailedPaymentSummary {

    // Current 30-day summary
    private Long totalFailedAttempts;

    private BigDecimal failedPaymentRate;

    private BigDecimal revenueAtRisk;

    private BigDecimal recoveryByRetryPercentage;

    // Previous 30-day summary
    private Long previousFailedAttempts;

    private BigDecimal previousFailedPaymentRate;

    private BigDecimal previousRevenueAtRisk;

    private BigDecimal previousRecoveryPercentage;

    // Growth and comparison metrics
    private BigDecimal failedAttemptsGrowth;

    private BigDecimal failedPaymentRateChange;

    private BigDecimal revenueAtRiskGrowth;

    private BigDecimal recoveryRateChange;
}