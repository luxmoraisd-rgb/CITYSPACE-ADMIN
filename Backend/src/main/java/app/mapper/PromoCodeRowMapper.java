package app.mapper;

import java.sql.ResultSet;
import java.sql.SQLException;

import org.springframework.jdbc.core.RowMapper;

import app.entity.PromoCode;
import app.util.CampaignStatus;
import app.util.DiscountType;

public class PromoCodeRowMapper implements RowMapper<PromoCode> {

    @Override
    public PromoCode mapRow(ResultSet rs, int rowNum)
            throws SQLException {

        PromoCode promo = new PromoCode();

        promo.setPromoId(rs.getLong("promo_id"));
        promo.setPromoCode(rs.getString("promo_code"));
        promo.setDiscountType(
                DiscountType.valueOf(rs.getString("discount_type"))
        );        promo.setDiscountValue(rs.getBigDecimal("discount_value"));
        promo.setMinimumAmount(rs.getBigDecimal("minimum_amount"));
        promo.setMaximumDiscount(rs.getBigDecimal("maximum_discount"));

        promo.setValidFrom(
                rs.getTimestamp("valid_from").toLocalDateTime());

        promo.setValidUntil(
                rs.getTimestamp("valid_until").toLocalDateTime());

        promo.setUsageLimit((Integer) rs.getObject("usage_limit"));
        promo.setCampaignStatus(
        	    rs.getString("campaign_status") != null
        	        ? CampaignStatus.valueOf(rs.getString("campaign_status"))
        	        : null
        	);

        	promo.setEnabled(rs.getObject("enabled", Boolean.class));

        return promo;
    }
}

