
package app.mapper;

import java.sql.ResultSet;
import java.sql.SQLException;

import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Component;

import app.entity.EventBooking;

@Component
public class EventBookingRowMapper implements RowMapper<EventBooking> {

    @Override
    public EventBooking mapRow(ResultSet rs, int rowNum)
            throws SQLException {

        EventBooking booking = new EventBooking();

        booking.setBookingId(rs.getString("booking_id"));
        booking.setUserId(rs.getString("user_id"));
        booking.setVendorId(rs.getString("vendor_id"));
        booking.setEventId(rs.getString("event_id"));
        booking.setSlotId(rs.getString("slot_id"));
        booking.setTicketCategoryId(rs.getString("ticket_category_id"));
        booking.setTicketTier(rs.getString("ticket_tier"));
        booking.setBookingDate(rs.getString("booking_date"));

        booking.setNumberOfTickets(
                rs.getInt("number_of_tickets"));

        booking.setTicketPrice(
                rs.getBigDecimal("ticket_price"));

        booking.setAmount(
                rs.getBigDecimal("amount"));

        booking.setStatus(rs.getString("status"));

        booking.setCreatedAt(
                rs.getTimestamp("created_at") != null
                ? rs.getTimestamp("created_at").toLocalDateTime()
                : null);

        booking.setUpdatedAt(
                rs.getTimestamp("updated_at") != null
                ? rs.getTimestamp("updated_at").toLocalDateTime()
                : null);

        return booking;
    }
}
