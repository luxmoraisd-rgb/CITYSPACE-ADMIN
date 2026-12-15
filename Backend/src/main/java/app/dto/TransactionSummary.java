package app.dto;

import java.math.BigDecimal;
import lombok.Data;

@Data
public class TransactionSummary {

    // Current and previous transaction counts
    private Long currentTransactions;
    private Long previousTransactions;

    // Successful payment counts
    private Long currentSuccessful;
    private Long previousSuccessful;

    // Successful transaction volume
    private BigDecimal currentVolume;
    private BigDecimal previousVolume;

    // Average successful transaction amount
    private BigDecimal currentAverageTicket;
    private BigDecimal previousAverageTicket;

    // Calculated dashboard metrics
    private BigDecimal currentSuccessRate;
    private BigDecimal previousSuccessRate;

    // Percentage changes compared with previous 30 days
    private BigDecimal transactionVolumeChange;
    private BigDecimal paymentAttemptsChange;
    private BigDecimal successRateChange;
    private BigDecimal averageTicketChange;
}