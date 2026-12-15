
package app.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import app.dto.EventResponseDto;
import app.dto.EventTicketTypeResponseDto;
import app.service.EventService;
import app.service.EventTicketTypeService;
import app.dto.EventBookingRequestDto;
import app.dto.EventBookingResponseDto;
import app.service.EventBookingService;
import app.dto.PromoCodeRequestDTO;
import app.dto.PromoCodeResponseDTO;
import app.service.PromoCodeService;
import app.dto.BookingSummaryResponseDto;
import app.service.BookingSummaryService;

@RestController
@RequestMapping("/api/booking")
public class EventBookingController {

    private final EventService eventService;
    private final EventTicketTypeService eventTicketTypeService;
    private final EventBookingService eventBookingService;
    private final PromoCodeService promoCodeService;
    private final BookingSummaryService bookingSummaryService;

    public EventBookingController(
            EventService eventService,
            EventTicketTypeService eventTicketTypeService,
            EventBookingService eventBookingService,
            PromoCodeService promoCodeService,
            BookingSummaryService bookingSummaryService) {

        this.eventService = eventService;
        this.eventTicketTypeService = eventTicketTypeService;
        this.eventBookingService = eventBookingService;
        this.promoCodeService = promoCodeService;
        this.bookingSummaryService = bookingSummaryService;
    }

    // Get all active events
    @GetMapping("/events")
    public List<EventResponseDto> getAllEvents() {
        return eventService.getAllEvents();
    }

    // Get event details by ID
    @GetMapping("/events/{eventId}")
    public EventResponseDto getEventById(
            @PathVariable Long eventId) {

        return eventService.getEventById(eventId);
    }

    // Get ticket types for a selected event
    @GetMapping("/events/{eventId}/ticket-types")
    public List<EventTicketTypeResponseDto> getTicketTypesByEventId(
            @PathVariable Long eventId) {

        return eventTicketTypeService.getTicketTypesByEventId(eventId);
    }
    
    @PostMapping("/events/book")
    public EventBookingResponseDto createBooking(
            @RequestParam String userId,
            @RequestBody EventBookingRequestDto requestDto) {

        return eventBookingService.createBooking(userId, requestDto);
    }
    @PostMapping("/promo-codes/validate")
    public PromoCodeResponseDTO validatePromoCode(
            @RequestBody PromoCodeRequestDTO requestDto) {

        return promoCodeService.validatePromoCode(requestDto);
    }
 // Get booking summary
    @GetMapping("/{bookingId}/summary")
    public BookingSummaryResponseDto getBookingSummary(
            @PathVariable String bookingId) {

        return bookingSummaryService.getBookingSummary(bookingId);
    }
    
    @PostMapping("/{bookingId}/promo-code")
    public PromoCodeResponseDTO applyPromoCode(
            @PathVariable String bookingId,
            @RequestBody PromoCodeRequestDTO requestDto) {

        return promoCodeService.applyPromoCode(bookingId, requestDto);
    }
}
