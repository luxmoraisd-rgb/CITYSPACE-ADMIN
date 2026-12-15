package app.mapper;

import java.sql.ResultSet;
import java.sql.SQLException;

import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Component;

import app.dto.ReviewResponse;

@Component
public class ReviewMapper implements RowMapper<ReviewResponse> {

    @Override
    public ReviewResponse mapRow(ResultSet rs, int rowNum) throws SQLException {

        ReviewResponse response = new ReviewResponse();

        response.setReviewId(rs.getString("review_id"));
        response.setEventId(rs.getString("event_id"));
        response.setCategory(rs.getString("category"));
        response.setCategoryName(rs.getString("category_name"));

        response.setUserId(rs.getString("user_id"));
        response.setUserName(rs.getString("user_name"));

        response.setRating(
            rs.getObject("rating") != null
                ? rs.getDouble("rating")
                : null
        );

        response.setReviewComment(rs.getString("review_comment"));
        response.setStatus(rs.getString("status"));
        response.setReplyComment(rs.getString("reply_comment"));

        response.setCreatedAt(
            rs.getTimestamp("created_at") != null
                ? rs.getTimestamp("created_at").toLocalDateTime()
                : null
        );

        return response;
    }
}