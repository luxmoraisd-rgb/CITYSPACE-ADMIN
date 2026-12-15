
package app.dao.impl;

import java.util.ResourceBundle;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import app.dao.EventBookingDao;
import app.entity.Booking;

@Repository
public class EventBookingDaoImpl implements EventBookingDao {

    private final JdbcTemplate jdbcTemplate;

    private final ResourceBundle sqlProperties =
            ResourceBundle.getBundle("SQL");

    public EventBookingDaoImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public String saveBooking(Booking booking) {

        String sql = sqlProperties.getString("INSERT_BOOKING");

        jdbcTemplate.update(sql,
                booking.getBookingId(),
                booking.getUserId(),
                booking.getId(),
                booking.getVendorId(),
                booking.getBookingDate(),
                booking.getSlotId(),
                booking.getNumberOfGuests(),
                booking.getBookingStatus(),
                booking.getTotalAmount(),
                booking.getTicketTypeId()
        );

        return booking.getBookingId();
    }
}
