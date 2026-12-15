package app.service.impl;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalTime;
import app.dao.EventDao;
import app.dto.EventResponseDto;
import app.entity.Event;
import app.service.EventService;

@Service
public class EventServiceImpl implements EventService {

    private final EventDao eventDao;

    public EventServiceImpl(EventDao eventDao) {
        this.eventDao = eventDao;
    }

    @Override
    public List<EventResponseDto> getAllEvents() {

        List<Event> events = eventDao.getAllEvents();

        return events.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    public EventResponseDto getEventById(Long eventId) {

        Event event = eventDao.getEventById(eventId);

        return convertToDto(event);
    }

    private EventResponseDto convertToDto(Event event) {

        EventResponseDto dto = new EventResponseDto();

        dto.setEventId(Long.valueOf(event.getId()));
        dto.setEventName(event.getEventName());
        dto.setCategory(event.getCategoryName());
        dto.setLocation(event.getEventLocation());

        if (event.getEventDate() != null) {
            dto.setEventDate(LocalDate.parse(event.getEventDate()));
        }

        if (event.getEventTime() != null) {
            dto.setStartTime(LocalTime.parse(event.getEventTime()));
        }

        dto.setDescription(event.getEventDescription());

        if (event.getEventImages() != null
                && !event.getEventImages().isEmpty()) {
            dto.setEventImageUrl(event.getEventImages().get(0));
        }

        return dto;
    }
}
