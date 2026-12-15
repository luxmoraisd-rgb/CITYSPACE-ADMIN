
package app.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "admin_otp")
@Data
@NoArgsConstructor
public class AdminOtp {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long otpId;
    private Long adminId;
    private String otpHash;
    private String purpose;
    private LocalDateTime expiryTime;
    private Boolean used;
    private LocalDateTime createdAt;

}
