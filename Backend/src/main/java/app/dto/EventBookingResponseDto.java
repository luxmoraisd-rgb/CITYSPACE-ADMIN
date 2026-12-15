
package app.dto;

import java.util.List;

public class EventBookingResponseDto {

	private String bookingId;
    private String bookingReference;
    private String userId;
    private Long eventId;
    private Long ticketTypeId;
    private Integer ticketQuantity;
    private String bookingStatus;
    private List<BookingAttendeeResponseDto> attendees;

    public String getBookingId() {
        return bookingId;
    }

    public void setBookingId(String bookingId) {
        this.bookingId = bookingId;
    }

    public String getBookingReference() {
        return bookingReference;
    }

    public void setBookingReference(String bookingReference) {
        this.bookingReference = bookingReference;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public Long getEventId() {
        return eventId;
    }

    public void setEventId(Long eventId) {
        this.eventId = eventId;
    }

    public Long getTicketTypeId() {
        return ticketTypeId;
    }

    public void setTicketTypeId(Long ticketTypeId) {
        this.ticketTypeId = ticketTypeId;
    }

    public Integer getTicketQuantity() {
        return ticketQuantity;
    }

    public void setTicketQuantity(Integer ticketQuantity) {
        this.ticketQuantity = ticketQuantity;
    }

    public String getBookingStatus() {
        return bookingStatus;
    }

    public void setBookingStatus(String bookingStatus) {
        this.bookingStatus = bookingStatus;
    }

    public List<BookingAttendeeResponseDto> getAttendees() {
        return attendees;
    }

    public void setAttendees(List<BookingAttendeeResponseDto> attendees) {
        this.attendees = attendees;
    }
}
