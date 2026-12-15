package app.dto;

import java.math.BigDecimal;
import java.util.List;

import lombok.Data;

@Data
public class ReviewDashboardResponse {

    private BigDecimal averageRating;

    private Long totalReviews;

    private Long pendingReviews;
    
    // Star rating breakdown (1 to 5 stars)
    private List<StarRatingBreakdownResponse> starRatingBreakdown;

}