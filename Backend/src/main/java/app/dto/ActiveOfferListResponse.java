package app.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ActiveOfferListResponse {
    private int days;
    private LocalDateTime asOf;
    private List<ActiveOfferResponse> items;
    private int page;
    private int size;
    private long totalElements;
    private long totalPages;
}
