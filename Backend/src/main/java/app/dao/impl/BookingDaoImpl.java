
package app.dao.impl;

import java.math.BigDecimal;
import java.util.ResourceBundle;

import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import app.dao.BookingDao;
import app.entity.Booking;
import app.exception.ResourceNotFoundException;

@Repository
public class BookingDaoImpl implements BookingDao {

    private final JdbcTemplate jdbcTemplate;

    private final ResourceBundle sqlProperties;

    public BookingDaoImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
        this.sqlProperties = ResourceBundle.getBundle("SQL");
    }

    @Override
    public Booking getBookingById(String bookingId) {

        String sql = sqlProperties.getString("GET_BOOKING_BY_ID");

        return findBooking(sql, bookingId);
    }


    private Booking findBooking(String sql, String bookingId) {

        try {
            return jdbcTemplate.queryForObject(sql, (rs, rowNum) -> {

                Booking booking = new Booking();

                booking.setBookingId(rs.getString("booking_id"));
                booking.setUserId(rs.getString("user_id"));
                booking.setId(rs.getString("id"));
                booking.setVendorId(rs.getString("vendor_id"));
                booking.setBookingDate(rs.getString("booking_date"));
                booking.setSlotId(rs.getString("slot_id"));
                booking.setNumberOfGuests(
                        rs.getInt("number_of_guests"));
                booking.setBookingStatus(
                        rs.getString("booking_status"));
                booking.setTotalAmount(
                        rs.getBigDecimal("total_amount"));
                booking.setTicketTypeId(
                        rs.getLong("ticket_type_id"));
                booking.setPromoCode(
                        rs.getString("promo_code"));
                booking.setDiscountAmount(
                        rs.getBigDecimal("discount_amount"));

                return booking;

            }, bookingId);

        } catch (EmptyResultDataAccessException ex) {
            throw new ResourceNotFoundException("Booking not found");
        }
    }

    @Override
    public boolean applyPromoCode(
            String bookingId,
            String promoCode,
            BigDecimal discountAmount) {

        String sql = sqlProperties.getString("APPLY_PROMO_CODE");

        int rowsAffected = jdbcTemplate.update(
                sql,
                promoCode,
                discountAmount,
                bookingId
        );

        return rowsAffected > 0;
    }
}
