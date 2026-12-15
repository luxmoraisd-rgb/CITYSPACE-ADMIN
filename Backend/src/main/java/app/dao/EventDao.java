package app.dao;

import java.util.List;

import app.entity.Event;

public interface EventDao {

    List<Event> getAllEvents();

    Event getEventById(Long eventId);
}
