package app.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "play_bookings")
public class PlayBooking {

    @Id
    @Column(name = "booking_id")
    private String bookingId;

    @Column(name = "vendor_id")
    private String vendorId;

    @Column(name = "booking_date")
    private LocalDateTime bookingDate;

    @Column(name = "status")
    private String status;
}