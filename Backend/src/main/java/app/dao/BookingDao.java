package app.dao;

import java.math.BigDecimal;
import app.entity.Booking;

public interface BookingDao {

    Booking getBookingById(String bookingId);

    boolean applyPromoCode(
            String bookingId,
            String promoCode,
            BigDecimal discountAmount);
}
