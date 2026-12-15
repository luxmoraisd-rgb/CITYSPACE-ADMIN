package app.service;

import app.dto.ReviewFilterRequest;
import app.dto.ReviewListResponse;
import app.dto.ReviewResponse;
import app.dto.ReviewUpdateRequest;

public interface ReviewService {

    // Get dashboard summary and filtered review list
    ReviewListResponse getReviews(ReviewFilterRequest request);

    // Get individual review details
    ReviewResponse getReviewById(String reviewId);

    // Update review status and admin reply
    ReviewResponse updateReview(String reviewId, ReviewUpdateRequest request);

}