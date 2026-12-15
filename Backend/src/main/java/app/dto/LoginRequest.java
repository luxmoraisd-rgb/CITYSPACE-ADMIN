
package app.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class LoginRequest {

    @NotBlank(message = "Email ID is required")
    @Email(message = "Please enter a valid email address")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must contain at least 8 characters")
    @Pattern(
        regexp = ".*[A-Z].*",
        message = "Password must contain at least one uppercase letter"
    )
    @Pattern(
        regexp = ".*[a-z].*",
        message = "Password must contain at least one lowercase letter"
    )
    @Pattern(
        regexp = ".*[^a-zA-Z0-9\\s].*",
        message = "Password must contain at least one special character"
    )
    private String password;

}
