package app.dao;

import java.util.List;

import app.dto.ReviewFilterRequest;
import app.dto.ReviewResponse;
import app.dto.ReviewDashboardResponse;
import app.dto.StarRatingBreakdownResponse;

public interface ReviewDao {

    // Dashboard summary
	ReviewDashboardResponse getReviewDashboard(ReviewFilterRequest request);
	
    // Star rating breakdown
	List<StarRatingBreakdownResponse> getStarRatingBreakdown(
		    ReviewFilterRequest request
		);
	
    // Get filtered and paginated reviews
    List<ReviewResponse> getReviews(ReviewFilterRequest request);

    // Get total number of filtered reviews
    Long getReviewCount(ReviewFilterRequest request);

    // Get individual review details
    ReviewResponse getReviewById(String reviewId);

    // Update review status and admin reply
    int updateReview(String reviewId, String status, String replyComment);
}