package app.dao;

import java.util.List;

import app.dto.VendorRecordProjection;

public interface VendorDao {

    List<VendorRecordProjection> findAllVendorRecords();

    List<VendorRecordProjection> searchVendorRecordsByName(String name);

    List<VendorRecordProjection> findVendorRecordsById(String vendorId);
}
