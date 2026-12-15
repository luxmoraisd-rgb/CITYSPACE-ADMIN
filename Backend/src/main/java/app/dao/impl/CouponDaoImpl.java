package app.dao.impl;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.PropertySource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

import app.dao.CouponDao;
import app.dto.CouponSummaryResponse;
import app.entity.Coupon;
import app.mapper.ApplicationMapper;
import app.mapper.CouponSummaryRowMapper;

@Repository
@PropertySource("classpath:sql.properties")
public class CouponDaoImpl implements CouponDao {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private CouponSummaryRowMapper couponSummaryRowMapper;

    @Value("${coupon.insert}")
    private String createCouponQuery;

    @Value("${couponManagement.getAll}")
    private String getAllCouponsQuery;

    @Value("${coupon.findById}")
    private String getCouponByIdQuery;

    @Value("${coupon.update}")
    private String updateCouponQuery;

    @Value("${coupon.archive}")
    private String deleteCouponQuery;

    @Value("${couponManagement.summary}")
    private String couponSummaryQuery;

    @Value("${couponManagement.countCode}")
    private String countCouponCodeQuery;
    
    @Value("${couponManagement.getStatusesByCode}")
    private String getCouponStatusesByCodeQuery;

    @Override
    public Long createCoupon(Coupon coupon) {

        GeneratedKeyHolder keyHolder =
                new GeneratedKeyHolder();

        jdbcTemplate.update(connection -> {

            PreparedStatement ps =
                    connection.prepareStatement(
                            createCouponQuery,
                            Statement.RETURN_GENERATED_KEYS);

            ps.setObject(1, coupon.getCouponCode());
            ps.setObject(2, coupon.getCouponName());
            ps.setObject(3, coupon.getCouponType());
            ps.setObject(4, coupon.getCompanyName());
            ps.setObject(5, coupon.getDescription());
            ps.setObject(6, coupon.getDiscountType());
            ps.setObject(7, coupon.getDiscountValue());
            ps.setObject(8, coupon.getValidFrom());
            ps.setObject(9, coupon.getValidUntil());
            ps.setObject(10, coupon.getUsageLimit());
            ps.setObject(11, coupon.getTotalUsage());
            ps.setObject(12, coupon.getCouponStatus());
            ps.setObject(13, coupon.getApplicability());
            ps.setObject(14, coupon.getEnabled());
            ps.setObject(15, coupon.getArchivedAt());
            ps.setObject(16, coupon.getCreatedBy());
            ps.setObject(17, coupon.getUpdatedBy());
            ps.setObject(18, coupon.getCreatedAt());
            ps.setObject(19, coupon.getUpdatedAt());

            return ps;

        }, keyHolder);

        Number key = keyHolder.getKey();

        if (key == null) {
            throw new IllegalStateException(
                    "Coupon ID generation failed");
        }

        return key.longValue();
    }

    @Override
    public List<Coupon> getAllCoupons(
            String search,
            String couponCode,
            String couponName,
            String couponType,
            String couponStatus,
            String discountType,
            LocalDate fromDate,
            LocalDate toDate) {

        LocalDateTime fromDateTime =
                fromDate == null
                        ? null
                        : fromDate.atStartOfDay();

        LocalDateTime toDateTime =
                toDate == null
                        ? null
                        : toDate.plusDays(1).atStartOfDay();

        return jdbcTemplate.query(
                getAllCouponsQuery,
                ApplicationMapper.COUPON,

                search, search, search,
                couponCode, couponCode,
                couponName, couponName,
                couponType, couponType,
                couponStatus, couponStatus,
                discountType, discountType,
                fromDateTime, fromDateTime,
                toDateTime, toDateTime);
    }

    @Override
    public Coupon getCouponById(Long couponId) {

        return jdbcTemplate.query(
                getCouponByIdQuery,
                ApplicationMapper.COUPON,
                couponId)
                .stream()
                .findFirst()
                .orElse(null);
    }

    @Override
    public boolean updateCoupon(
            Long couponId,
            Coupon coupon) {

        int rows = jdbcTemplate.update(
                updateCouponQuery,
                coupon.getCouponName(),
                coupon.getCouponType(),
                coupon.getCompanyName(),
                coupon.getDescription(),
                coupon.getDiscountType(),
                coupon.getDiscountValue(),
                coupon.getValidFrom(),
                coupon.getValidUntil(),
                coupon.getUsageLimit(),
                coupon.getApplicability(),
                coupon.getCouponStatus(),
                coupon.getEnabled(),
                coupon.getUpdatedBy(),
                coupon.getUpdatedAt(),
                couponId);

        return rows > 0;
    }

    @Override
    public boolean deleteCoupon(
            Long couponId,
            String adminId,
            LocalDateTime now) {

        return jdbcTemplate.update(
                deleteCouponQuery,
                now,
                now,
                adminId,
                couponId) > 0;
    }

    @Override
    public CouponSummaryResponse getCouponSummary() {

        return jdbcTemplate.queryForObject(
                couponSummaryQuery,
                couponSummaryRowMapper);
    }

    @Override
    public int countCouponCode(String couponCode) {
        Integer count = jdbcTemplate.queryForObject(
                countCouponCodeQuery,
                Integer.class,
                couponCode);

        return count == null ? 0 : count;
    }
    
    
    @Override
    public List<String> getCouponStatusesByCode(String couponCode) {
        return jdbcTemplate.queryForList(
                getCouponStatusesByCodeQuery,
                String.class,
                couponCode);
    }

	@Override
	public boolean updateCouponStatus(Long couponId, String status) {
		// TODO Auto-generated method stub
		return false;
	}
	
	
}