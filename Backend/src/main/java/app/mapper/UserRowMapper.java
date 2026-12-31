package app.mapper;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.LocalDateTime;

import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Component;

import app.entity.User;

@Component
public class UserRowMapper implements RowMapper<User> {

    @Override
    public User mapRow(ResultSet rs, int rowNum)
            throws SQLException {

        User  user = new User();

        user.setUserId(rs.getString("user_id"));
        user.setUserName(rs.getString("user_name"));
        user.setEmail(rs.getString("email"));
        user.setUserLocation(rs.getString("user_location"));
        Object phoneObj = rs.getObject("phoneno");
        if (phoneObj instanceof Number) {
            user.setPhoneno(((Number) phoneObj).longValue());
        }

        user.setStatus(rs.getString("status"));
        Timestamp createdAt = rs.getTimestamp("created_at");

        LocalDateTime createdAtDateTime = (createdAt != null)
                ? createdAt.toLocalDateTime()
                : null;

        return user;
    }
}
