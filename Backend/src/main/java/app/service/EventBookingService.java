
package app.service;

import app.dto.EventBookingRequestDto;
import app.dto.EventBookingResponseDto;

public interface EventBookingService {

    EventBookingResponseDto createBooking(
            String userId,
            EventBookingRequestDto requestDto);

}
