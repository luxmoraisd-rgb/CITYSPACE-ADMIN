
package app.dao;

import java.util.List;

import app.entity.EventTicketType;

public interface EventTicketTypeDao {

    List<EventTicketType> getTicketTypesByEventId(Long eventId);

    EventTicketType getTicketTypeById(Long ticketTypeId);

    boolean reduceAvailableQuantity(Long ticketTypeId, Integer quantity);

}
