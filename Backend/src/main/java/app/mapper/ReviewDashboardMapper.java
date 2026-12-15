package app.mapper;

import java.sql.ResultSet;
import java.sql.SQLException;

import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Component;

import app.dto.ReviewDashboardResponse;
import app.dto.StarRatingBreakdownResponse;

@Component
public class ReviewDashboardMapper {

    public ReviewDashboardResponse mapDashboard(ResultSet rs) throws SQLException {

        ReviewDashboardResponse response = new ReviewDashboardResponse();

        response.setAverageRating(rs.getBigDecimal("average_rating"));
        response.setTotalReviews(rs.getLong("total_reviews"));
        response.setPendingReviews(rs.getLong("pending_reviews"));

        return response;
    }

    public RowMapper<StarRatingBreakdownResponse> starRatingBreakdownMapper() {

        return (rs, rowNum) -> {

            StarRatingBreakdownResponse response = new StarRatingBreakdownResponse();

            response.setStarRating(rs.getInt("star_rating"));
            response.setReviewCount(rs.getLong("review_count"));

            response.setPercentage(
                rs.getObject("percentage") != null
                    ? rs.getDouble("percentage")
                    : 0.0
            );

            return response;
        };
    }
}