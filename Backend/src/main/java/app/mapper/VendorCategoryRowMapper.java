package app.mapper;

import app.dto.VendorCategoryDto;
import org.springframework.jdbc.core.RowMapper;
import java.sql.ResultSet;
import java.sql.SQLException;

public class VendorCategoryRowMapper implements RowMapper<VendorCategoryDto> {
    @Override
    public VendorCategoryDto mapRow(ResultSet r, int rowNum) throws SQLException {
        return new VendorCategoryDto(r.getString("parent_category"),
                r.getString("category_name"), r.getString("location"));
    }
}
