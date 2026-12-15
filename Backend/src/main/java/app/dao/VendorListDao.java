package app.dao;

import app.dto.VendorListRequest;
import app.dto.*;
import java.util.List;
import java.util.Optional;

public interface VendorListDao {
    VendorSummaryDto summary();
    VendorFiltersDto options();
    long count(VendorListRequest request);
    List<VendorItemDto> page(VendorListRequest request);
    Optional<VendorItemDto> find(String vendorId);
}
