package app.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VendorListRequest {

    private String search;
    private String status;
    private String category;
    private String city;
    private int page;
    private int size;
    private String sort;
}