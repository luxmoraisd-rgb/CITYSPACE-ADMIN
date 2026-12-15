package app.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ActiveOfferRequest {
    private int days;
    private int page;
    private int size;
}
