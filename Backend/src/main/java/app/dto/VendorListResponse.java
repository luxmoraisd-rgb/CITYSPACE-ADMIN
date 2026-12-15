package app.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VendorListResponse {

    private VendorSummaryDto summary;
    private VendorFiltersDto filters;
    private List<VendorItemDto> items;
    private int page;
    private int size;
    private long totalElements;
    private long totalPages;
}
