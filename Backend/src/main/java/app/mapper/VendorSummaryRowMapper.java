package app.mapper;

import app.dto.VendorSummaryDto;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Component;
import java.sql.ResultSet;
import java.sql.SQLException;

@Component
public class VendorSummaryRowMapper implements RowMapper<VendorSummaryDto> {

    @Override
    public VendorSummaryDto mapRow(ResultSet r, int rowNum) throws SQLException {
        return new VendorSummaryDto(
            r.getLong("total"),
            r.getLong("active_count"),
            r.getLong("pending_count"),
            r.getLong("blocked_count")
        );
    }
}