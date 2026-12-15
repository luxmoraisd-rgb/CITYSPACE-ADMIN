
package app.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ApiResponseDto<T> {

    private Boolean success;
    private Integer status;
    private String message;
    private T data;
    private LocalDateTime timestamp;

    // Existing method - preserve
    public static <T> ApiResponseDto<T> success(
            Integer status,
            String message,
            T data) {

        return new ApiResponseDto<>(
                true,
                status,
                message,
                data,
                LocalDateTime.now()
        );
    }

    // New overloaded method
    public static <T> ApiResponseDto<T> success(
            String message,
            T data) {

        return new ApiResponseDto<>(
                true,
                200,
                message,
                data,
                LocalDateTime.now()
        );
    }
    
    public static <T> ApiResponseDto<T> failure(
            Integer status,
            String message) {

        return new ApiResponseDto<>(
                false,
                status,
                message,
                null,
                LocalDateTime.now()
        );
    }
}
