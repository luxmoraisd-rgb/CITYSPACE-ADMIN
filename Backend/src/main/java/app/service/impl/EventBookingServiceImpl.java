
package app.service.impl;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import app.dao.BookingAttendeeDao;
import app.dao.EventBookingDao;
import app.dao.EventTicketTypeDao;
import app.dto.BookingAttendeeRequestDto;
import app.dto.BookingAttendeeResponseDto;
import app.dto.EventBookingRequestDto;
import app.dto.EventBookingResponseDto;
import app.entity.Booking;
import app.entity.BookingAttendee;
import app.entity.EventTicketType;
import app.exception.InsufficientTicketsException;
import app.exception.InvalidBookingException;
import app.service.EventBookingService;

@Service
public class EventBookingServiceImpl implements EventBookingService {

    private final EventBookingDao eventBookingDao;
    private final EventTicketTypeDao eventTicketTypeDao;
    private final BookingAttendeeDao bookingAttendeeDao;

    public EventBookingServiceImpl(
            EventBookingDao eventBookingDao,
            EventTicketTypeDao eventTicketTypeDao,
            BookingAttendeeDao bookingAttendeeDao) {

        this.eventBookingDao = eventBookingDao;
        this.eventTicketTypeDao = eventTicketTypeDao;
        this.bookingAttendeeDao = bookingAttendeeDao;
    }

    @Override
    @Transactional
    public EventBookingResponseDto createBooking(
            String userId,
            EventBookingRequestDto requestDto) {

        if (userId == null || userId.isBlank()) {
            throw new InvalidBookingException("User ID is required");
        }

        if (requestDto.getEventId() == null
                || requestDto.getTicketTypeId() == null
                || requestDto.getTicketQuantity() == null
                || requestDto.getTicketQuantity() < 1
                || requestDto.getTicketQuantity() > 10) {

            throw new InvalidBookingException("Invalid booking details");
        }

        List<BookingAttendeeRequestDto> attendees =
                requestDto.getAttendees();

        if (attendees == null
                || attendees.size() != requestDto.getTicketQuantity()) {

            throw new InvalidBookingException(
                    "Attendee count must match ticket quantity");
        }

        EventTicketType ticketType =
                eventTicketTypeDao.getTicketTypeById(
                        requestDto.getTicketTypeId());

        if (!ticketType.getEventId().equals(requestDto.getEventId())) {
            throw new InvalidBookingException(
                    "Selected ticket does not belong to this event");
        }

        // Create shared Booking entity
        Booking booking = new Booking();

        String bookingId = UUID.randomUUID().toString();

        booking.setBookingId(bookingId);
        booking.setUserId(userId);
        booking.setId(String.valueOf(requestDto.getEventId()));
        booking.setNumberOfGuests(requestDto.getTicketQuantity());
        booking.setBookingStatus("PENDING");
        booking.setBookingDate(LocalDate.now().toString());
        booking.setTicketTypeId(requestDto.getTicketTypeId());

        BigDecimal totalAmount = ticketType.getTicketPrice()
                .multiply(BigDecimal.valueOf(
                        requestDto.getTicketQuantity()));

        booking.setTotalAmount(totalAmount);

        // Save booking
        eventBookingDao.saveBooking(booking);

        // Reduce available ticket quantity
        boolean quantityReduced =
                eventTicketTypeDao.reduceAvailableQuantity(
                        requestDto.getTicketTypeId(),
                        requestDto.getTicketQuantity());

        if (!quantityReduced) {
            throw new InsufficientTicketsException(
                    "Insufficient tickets available for the selected ticket type");
        }

        // Save attendee details
        List<BookingAttendeeResponseDto> attendeeResponses =
                new ArrayList<>();

        for (BookingAttendeeRequestDto attendeeRequest : attendees) {

            BookingAttendee attendee = new BookingAttendee();

            attendee.setBookingId(bookingId);
            attendee.setFullName(attendeeRequest.getFullName());
            attendee.setEmail(attendeeRequest.getEmail());
            attendee.setPhoneNumber(attendeeRequest.getPhoneNumber());
            attendee.setSpecialRequests(
                    attendeeRequest.getSpecialRequests());

            Long attendeeId =
                    bookingAttendeeDao.saveAttendee(attendee);

            BookingAttendeeResponseDto attendeeResponse =
                    new BookingAttendeeResponseDto();

            attendeeResponse.setAttendeeId(attendeeId);
            attendeeResponse.setFullName(attendee.getFullName());
            attendeeResponse.setEmail(attendee.getEmail());
            attendeeResponse.setPhoneNumber(attendee.getPhoneNumber());
            attendeeResponse.setSpecialRequests(
                    attendee.getSpecialRequests());

            attendeeResponses.add(attendeeResponse);
        }

        // Prepare response
        EventBookingResponseDto response = new EventBookingResponseDto();

        response.setBookingId(bookingId);
        response.setBookingReference(bookingId);
        response.setUserId(userId);
        response.setEventId(requestDto.getEventId());
        response.setTicketTypeId(requestDto.getTicketTypeId());
        response.setTicketQuantity(requestDto.getTicketQuantity());
        response.setBookingStatus(booking.getBookingStatus());
        response.setAttendees(attendeeResponses);

        return response;
    }
}
