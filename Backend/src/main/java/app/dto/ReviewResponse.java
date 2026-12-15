package app.dto;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class ReviewResponse {

    private String reviewId;

    private String eventId;

    // Category from event.category_name
    private String category;

    // Event name from event.event_name
    private String categoryName;

    private String userId;

    private String userName;

    private Double rating;

    private String reviewComment;

    private String status;

    private String replyComment;

    private LocalDateTime createdAt;

}