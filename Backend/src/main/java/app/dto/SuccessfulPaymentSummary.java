package app.dto;

import java.math.BigDecimal;

import lombok.Data;

@Data
public class SuccessfulPaymentSummary {

    // Current period metrics
    private Long totalSuccessfulPayments;

    private BigDecimal totalAmountReceived;

    private BigDecimal averagePaymentAmount;

    private BigDecimal successRate;

    // Previous period metrics
    private Long previousSuccessfulPayments;

    private BigDecimal previousTotalAmount;

    private BigDecimal previousAveragePaymentAmount;

    private BigDecimal previousSuccessRate;

    // Growth metrics
    private BigDecimal successfulPaymentsGrowth;

    private BigDecimal totalAmountGrowth;

    private BigDecimal averagePaymentGrowth;

    private BigDecimal successRateGrowth;

	public void setPreviousPeriodGrowthPercentage(BigDecimal growthPercentage) {
		// TODO Auto-generated method stub
		
	}
}