package app.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import lombok.Data;

@Data
public class TransactionTrend {

    private LocalDate transactionDate;

    private Long totalTransactions;

    private Long successfulTransactions;

    private BigDecimal successfulVolume;
}