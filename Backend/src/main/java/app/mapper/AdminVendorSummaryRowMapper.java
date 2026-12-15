
package app.mapper;

import app.dto.VendorSummaryResponse;
import app.dto.KpiMetric;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Component;
import java.sql.ResultSet;
import java.sql.SQLException;

@Component
public class AdminVendorSummaryRowMapper implements RowMapper<VendorSummaryResponse> {

    @Override
    public VendorSummaryResponse mapRow(ResultSet rs, int rowNum) throws SQLException {

        VendorSummaryResponse response = new VendorSummaryResponse();

        KpiMetric<Long> total = new KpiMetric<>();
        total.setValue(rs.getLong("total"));
        response.setTotalVendors(total);

        KpiMetric<Long> active = new KpiMetric<>();
        active.setValue(rs.getLong("active_count"));
        response.setActiveVendors(active);

        return response;
    }
}
