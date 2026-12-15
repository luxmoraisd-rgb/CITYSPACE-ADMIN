
package app.service;

import java.util.List;

import app.dto.EventResponseDto;

public interface EventService {

    List<EventResponseDto> getAllEvents();

    EventResponseDto getEventById(Long eventId);
}

