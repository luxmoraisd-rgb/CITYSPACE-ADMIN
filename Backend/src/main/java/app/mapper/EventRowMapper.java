
package app.mapper;

import java.sql.ResultSet;
import java.sql.SQLException;

import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Component;

import app.entity.Event;
import app.util.StringListJsonConverter;

@Component
public class EventRowMapper implements RowMapper<Event> {

    @Override
    public Event mapRow(ResultSet rs, int rowNum) throws SQLException {

        Event event = new Event();

        event.setId(rs.getString("id"));
        event.setEventName(rs.getString("event_name"));
        event.setCategoryName(rs.getString("category_name"));
        event.setEventLocation(rs.getString("event_location"));
        event.setEventDate(rs.getString("event_date"));
        event.setEventTime(rs.getString("event_time"));
        event.setEventDescription(rs.getString("event_description"));

        event.setEventImages(
            new StringListJsonConverter()
                .convertToEntityAttribute(rs.getString("event_images"))
        );

        event.setEventStatus(rs.getString("event_status"));

        if (rs.getTimestamp("created_at") != null) {
            event.setCreatedAt(
                rs.getTimestamp("created_at").toLocalDateTime()
            );
        }

        if (rs.getTimestamp("updated_at") != null) {
            event.setUpdatedAt(
                rs.getTimestamp("updated_at").toLocalDateTime()
            );
        }

        return event;
    }
}
