package app.service;

import app.dto.VendorListRequest;
import app.dto.*;

public interface VendorListService {
	VendorListResponse list(VendorListRequest request);

	VendorItemDto view(String vendorId);
}
