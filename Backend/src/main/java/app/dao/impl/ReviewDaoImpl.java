package app.dao.impl;

import java.sql.Date;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.util.StringUtils;

import app.dao.ReviewDao;
import app.dto.ReviewDashboardResponse;
import app.dto.ReviewFilterRequest;
import app.dto.ReviewResponse;
import app.dto.StarRatingBreakdownResponse;
import app.mapper.ReviewDashboardMapper;
import app.mapper.ReviewMapper;

@Repository
public class ReviewDaoImpl implements ReviewDao {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private ReviewMapper reviewMapper;

    @Autowired
    private ReviewDashboardMapper reviewDashboardMapper;


    // ==========================================
    // SQL PROPERTY INJECTIONS
    // ==========================================

    @Value("${review.getDashboard}")
    private String getDashboardQuery;

    @Value("${review.getStarRatingBreakdown}")
    private String getStarRatingBreakdownQuery;

    @Value("${review.getReviews}")
    private String getReviewsQuery;

    @Value("${review.getReviewCount}")
    private String getReviewCountQuery;

    @Value("${review.getReviewById}")
    private String getReviewByIdQuery;

    @Value("${review.updateReview}")
    private String updateReviewQuery;


    // ==========================================
    // 1. GET REVIEW DASHBOARD
    // ==========================================

    @Override
    public ReviewDashboardResponse getReviewDashboard(
            ReviewFilterRequest request) {

        String category = getCategory(request);

        return jdbcTemplate.queryForObject(
                getDashboardQuery,
                (rs, rowNum) -> reviewDashboardMapper.mapDashboard(rs),
                category,
                category
        );
    }


    // ==========================================
    // 2. GET STAR RATING BREAKDOWN
    // ==========================================

    @Override
    public List<StarRatingBreakdownResponse> getStarRatingBreakdown(
            ReviewFilterRequest request) {

        String category = getCategory(request);

        return jdbcTemplate.query(
                getStarRatingBreakdownQuery,
                reviewDashboardMapper.starRatingBreakdownMapper(),
                category, category,
                category, category,
                category
        );
    }


    // ==========================================
    // 3. GET FILTERED AND PAGINATED REVIEWS
    // ==========================================

    @Override
    public List<ReviewResponse> getReviews(
            ReviewFilterRequest request) {

        Object[] filterParams = getFilterParameters(request);

        int page = request.getPage() != null
                ? request.getPage()
                : 0;

        int size = request.getSize() != null
                ? request.getSize()
                : 10;

        long offset = (long) page * size;

        Object[] queryParams = new Object[filterParams.length + 2];

        System.arraycopy(
                filterParams,
                0,
                queryParams,
                0,
                filterParams.length
        );

        queryParams[filterParams.length] = size;
        queryParams[filterParams.length + 1] = offset;

        return jdbcTemplate.query(
                getReviewsQuery,
                reviewMapper,
                queryParams
        );
    }


    // ==========================================
    // 4. GET TOTAL FILTERED REVIEW COUNT
    // ==========================================

    @Override
    public Long getReviewCount(
            ReviewFilterRequest request) {

        Object[] params = getFilterParameters(request);

        Long count = jdbcTemplate.queryForObject(
                getReviewCountQuery,
                Long.class,
                params
        );

        return count != null ? count : 0L;
    }


    // ==========================================
    // 5. GET INDIVIDUAL REVIEW DETAILS
    // ==========================================

    @Override
    public ReviewResponse getReviewById(String reviewId) {

        try {

            return jdbcTemplate.queryForObject(
                    getReviewByIdQuery,
                    reviewMapper,
                    reviewId
            );

        } catch (EmptyResultDataAccessException ex) {

            return null;
        }
    }


    // ==========================================
    // 6. UPDATE REVIEW STATUS AND ADMIN REPLY
    // ==========================================

    @Override
    public int updateReview(
            String reviewId,
            String status,
            String replyComment) {

        return jdbcTemplate.update(
                updateReviewQuery,
                status,
                replyComment,
                reviewId
        );
    }


    // ==========================================
    // COMMON CATEGORY HANDLING
    // ==========================================

    private String getCategory(ReviewFilterRequest request) {

        return request != null && StringUtils.hasText(request.getCategory())
                ? request.getCategory().trim().toUpperCase()
                : null;
    }


    // ==========================================
    // COMMON REVIEW FILTER PARAMETERS
    // ==========================================

    private Object[] getFilterParameters(
            ReviewFilterRequest request) {

        String category = getCategory(request);

        Integer rating = request.getRating();

        String status = StringUtils.hasText(request.getStatus())
                ? request.getStatus().trim().toUpperCase()
                : null;

        Date startDate = request.getStartDate() != null
                ? Date.valueOf(request.getStartDate())
                : null;

        Date endDate = request.getEndDate() != null
                ? Date.valueOf(request.getEndDate())
                : null;

        String search = StringUtils.hasText(request.getSearch())
                ? request.getSearch().trim()
                : null;

        return new Object[] {

                category,
                category,

                rating,
                rating,

                status,
                status,

                startDate,
                startDate,

                endDate,
                endDate,

                search,
                search,
                search
        };
    }

}