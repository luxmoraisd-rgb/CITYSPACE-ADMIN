package app.mapper;

import app.dto.ActiveOfferChartDto;
import java.sql.*;
import org.springframework.jdbc.core.RowMapper;

public class ActiveOfferChartRowMapper implements RowMapper<ActiveOfferChartDto> {
    @Override
    public ActiveOfferChartDto mapRow(ResultSet r, int rowNum) throws SQLException {
        return new ActiveOfferChartDto(r.getString("label"), r.getLong("metric"));
    }
}
