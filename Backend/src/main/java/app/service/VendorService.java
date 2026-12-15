package app.service;

import java.util.List;

import app.dto.DocumentVendorInfoDto;

public interface VendorService {

    List<DocumentVendorInfoDto> getVendors();

    List<DocumentVendorInfoDto> searchVendors(String vendorName, String vendorId);

    DocumentVendorInfoDto getVendor(String vendorId);
}
