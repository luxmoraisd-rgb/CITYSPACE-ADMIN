package app.mapper;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;

import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Component;

import app.entity.Coupon;



@Component
public class CouponRowMapper implements RowMapper<Coupon> {

	@Override
	public Coupon mapRow(ResultSet rs, int rowNum) throws SQLException {

		Coupon coupon = new Coupon();

		coupon.setCouponId(rs.getLong("coupon_id"));
		coupon.setCouponCode(rs.getString("coupon_code"));
		coupon.setCouponName(rs.getString("coupon_name"));
		coupon.setCouponType(rs.getString("coupon_type"));
		coupon.setCompanyName(rs.getString("company_name"));
		coupon.setDescription(rs.getString("description"));

		coupon.setDiscountType(rs.getString("discount_type"));
		coupon.setDiscountValue(rs.getBigDecimal("discount_value"));

		Timestamp validFrom = rs.getTimestamp("valid_from");
		if (validFrom != null) {
			coupon.setValidFrom(validFrom.toLocalDateTime());
		}

		Timestamp validUntil = rs.getTimestamp("valid_until");
		if (validUntil != null) {
			coupon.setValidUntil(validUntil.toLocalDateTime());
		}

		coupon.setUsageLimit(rs.getInt("usage_limit"));

		coupon.setTotalUsage(rs.getInt("total_usage"));

		coupon.setCouponStatus(rs.getString("coupon_status"));

		coupon.setApplicability(rs.getString("applicability"));

		coupon.setCreatedBy(String.valueOf(rs.getObject("created_by")));

		coupon.setUpdatedBy(String.valueOf(rs.getObject("updated_by")));

		Timestamp createdAt = rs.getTimestamp("created_at");
		if (createdAt != null) {
			coupon.setCreatedAt(createdAt.toLocalDateTime());
		}

		Timestamp updatedAt = rs.getTimestamp("updated_at");
		if (updatedAt != null) {
			coupon.setUpdatedAt(updatedAt.toLocalDateTime());
		}

		return coupon;
	}
}