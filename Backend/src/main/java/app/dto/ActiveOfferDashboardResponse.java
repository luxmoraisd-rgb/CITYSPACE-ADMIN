package app.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ActiveOfferDashboardResponse {
    private int days;
    private LocalDateTime asOf;
    private ActiveOfferSummaryDto summary;
    private List<ActiveOfferChartDto> offersByType;
    private List<ActiveOfferChartDto> offersByDiscountLevel;
    private List<ActiveOfferChartDto> topRedeemedOffers;
}
