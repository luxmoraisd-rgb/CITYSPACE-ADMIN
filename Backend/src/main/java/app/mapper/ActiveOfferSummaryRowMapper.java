package app.mapper;

import app.dto.ActiveOfferSummaryDto;
import java.sql.*;
import org.springframework.jdbc.core.RowMapper;

public class ActiveOfferSummaryRowMapper implements RowMapper<ActiveOfferSummaryDto> {
    @Override
    public ActiveOfferSummaryDto mapRow(ResultSet r, int rowNum) throws SQLException {
        return new ActiveOfferSummaryDto(r.getLong("active_count"), r.getLong("used_count"),
                r.getLong("redeemed"), r.getBigDecimal("total_discount"),
                r.getBigDecimal("avg_amount"), r.getBigDecimal("avg_percent"), r.getLong("expiring"));
    }
}
