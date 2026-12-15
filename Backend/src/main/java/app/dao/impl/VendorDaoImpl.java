package app.dao.impl;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.PropertySource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import app.dao.VendorDao;
import app.dto.VendorRecordProjection;
import app.mapper.ApplicationMapper;

@Repository
@Transactional(readOnly = true)
@PropertySource("classpath:sql.properties")
public class VendorDaoImpl implements VendorDao {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Value("${vendor.records.kyc}")
    private String vendorKycQuery;

    @Value("${vendor.records.gst}")
    private String vendorGstQuery;

    @Value("${vendor.records.bank}")
    private String vendorBankQuery;

    @Value("${vendor.records.master}")
    private String vendorMasterQuery;

    @Override
    public List<VendorRecordProjection> findAllVendorRecords() {
        return queryVendorRecords(null, null);
    }

    @Override
    public List<VendorRecordProjection> searchVendorRecordsByName(String name) {
        return queryVendorRecords(name, null);
    }

    @Override
    public List<VendorRecordProjection> findVendorRecordsById(String vendorId) {
        return queryVendorRecords(null, vendorId);
    }

    private List<VendorRecordProjection> queryVendorRecords(
            String name,
            String vendorId) {
        List<VendorRecordProjection> records = new ArrayList<>();
        addRecords(records, vendorKycQuery, name, vendorId);
        addRecords(records, vendorGstQuery, name, vendorId);
        addRecords(records, vendorBankQuery, name, vendorId);
        addRecords(records, vendorMasterQuery, name, vendorId);
        return records;
    }

    private void addRecords(
            List<VendorRecordProjection> records,
            String jpql,
            String name,
            String vendorId) {
        String namePattern = name == null
                ? null : name.toLowerCase(java.util.Locale.ROOT) + "%";
        records.addAll(jdbcTemplate.query(
                jpql,
                ApplicationMapper.VENDOR_RECORD,
                namePattern,
                namePattern,
                vendorId,
                vendorId));
    }
}
