package app.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "event_booking")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EventBooking {
    @Id
    @Column(name = "booking_id")
    private String bookingId;
    private String userId;
    private String vendorId;

    @Column(nullable = false)
    private String eventId;
    private String slotId;
    private String ticketCategoryId;
    private String ticketTier;
    private String bookingDate;
    private Integer numberOfTickets;

    @Column(precision = 12, scale = 2)
    private BigDecimal ticketPrice;

    @Column(precision = 12, scale = 2)
    private BigDecimal amount;
    private String status;

    @Transient
    private String customerName;

    @Transient
    private String eventName;

    @Transient
    private String eventDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

}