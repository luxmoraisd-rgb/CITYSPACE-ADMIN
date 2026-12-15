package app.mapper;

import app.dto.ActiveOfferResponse;
import java.sql.*;
import org.springframework.jdbc.core.RowMapper;

public class ActiveOfferRowMapper implements RowMapper<ActiveOfferResponse> {
    @Override
    public ActiveOfferResponse mapRow(ResultSet r, int rowNum) throws SQLException {
        var amount = r.getBigDecimal("discount_value");
        String unit = r.getString("discount_type");
        String n = amount.stripTrailingZeros().toPlainString();
        String discount = "PERCENTAGE".equals(unit) ? n + "% off"
                : "FLAT_AMOUNT".equals(unit) ? "₹" + n + " off" : n;
        long days = r.getLong("expiry_days");
        return new ActiveOfferResponse(r.getLong("campaign_id"), r.getString("title"),
                r.getString("code"), r.getString("kind"), unit, amount, discount,
                r.getObject("valid_until", java.time.LocalDateTime.class), days,
                days <= 5 ? "Expiring soon" : "Active", r.getLong("redeemed"));
    }
}
