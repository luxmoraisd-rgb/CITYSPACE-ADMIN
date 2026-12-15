package app.mapper;

import app.dto.VendorItemDto;
import org.springframework.jdbc.core.RowMapper;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDateTime;
import java.util.ArrayList;

public class VendorRowMapper implements RowMapper<VendorItemDto> {
    @Override
    public VendorItemDto mapRow(ResultSet r, int rowNum) throws SQLException {
        return new VendorItemDto(r.getString("vendor_id"), r.getString("vendor_name"),
                r.getString("username"), r.getString("contact_name"), r.getString("email"),
                r.getString("country_code"), r.getString("mobile_number"), r.getString("vendor_location"),
                r.getString("account_status"), r.getObject("created_at", LocalDateTime.class),
                new ArrayList<>());
    }
}
