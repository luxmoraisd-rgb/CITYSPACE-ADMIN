
package app.dao.impl;

import java.util.List;
import java.util.ResourceBundle;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import app.dao.EventDao;
import app.entity.Event;
import app.mapper.EventRowMapper;

@Repository
public class EventDaoImpl implements EventDao {

    private final JdbcTemplate jdbcTemplate;

    private final ResourceBundle sqlProperties =
            ResourceBundle.getBundle("SQL");

    public EventDaoImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public List<Event> getAllEvents() {

        String sql = sqlProperties.getString("GET_ALL_EVENTS");

        return jdbcTemplate.query(sql, new EventRowMapper());
    }

    @Override
    public Event getEventById(Long eventId) {

        String sql = sqlProperties.getString("GET_EVENT_BY_ID");

        return jdbcTemplate.queryForObject(
                sql,
                new EventRowMapper(),
                eventId
        );
    }
}
