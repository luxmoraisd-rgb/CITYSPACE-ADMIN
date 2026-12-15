package app.dto;

import java.time.LocalDate;

import org.springframework.format.annotation.DateTimeFormat;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;

import lombok.Data;

@Data
public class ReviewFilterRequest {

    // Category filter
    @Pattern(
        regexp = "(?i)EVENT|DINING|STORE|PLAY|ACTIVITIES",
        message = "Invalid category. Allowed values: EVENT, DINING, STORE, PLAY, ACTIVITIES"
    )
    private String category;

    // Rating filter
    @Min(value = 1, message = "Rating must be at least 1")
    @Max(value = 5, message = "Rating must not exceed 5")
    private Integer rating;

    // Review status filter
    @Pattern(
        regexp = "(?i)PENDING|APPROVED|REJECTED",
        message = "Invalid status. Allowed values: PENDING, APPROVED, REJECTED"
    )
    private String status;

    // Date range filter
    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate startDate;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate endDate;

    // Search by username or event name
    private String search;

    // Pagination
    @Min(value = 0, message = "Page number cannot be negative")
    private Integer page = 0;

    @Min(value = 1, message = "Page size must be at least 1")
    @Max(value = 100, message = "Page size cannot exceed 100")
    private Integer size = 10;

}