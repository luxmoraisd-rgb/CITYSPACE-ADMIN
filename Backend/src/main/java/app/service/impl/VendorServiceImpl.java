package app.service.impl;

import java.util.List;

import org.springframework.stereotype.Service;

import app.dao.VendorDao;
import app.dto.DocumentVendorInfoDto;
import app.dto.VendorRecordProjection;
import app.exception.GlobalException.InvalidDocumentFilterException;
import app.exception.GlobalException.VendorNotFoundException;
import app.mapper.ApplicationMapper;
import app.service.VendorIdParser;
import app.service.VendorService;

@Service
public class VendorServiceImpl implements VendorService {

    private final VendorDao vendorDao;
    private final ApplicationMapper mapper;

    public VendorServiceImpl(
            VendorDao vendorDao,
            ApplicationMapper mapper) {
        this.vendorDao = vendorDao;
        this.mapper = mapper;
    }

    @Override
    public List<DocumentVendorInfoDto> getVendors() {
        return mapper.toVendorDtos(vendorDao.findAllVendorRecords());
    }

    @Override
    public List<DocumentVendorInfoDto> searchVendors(String vendorName, String vendorId) {
        boolean hasName = vendorName != null && !vendorName.isBlank();
        boolean hasVendorId = vendorId != null && !vendorId.isBlank();
        if (hasName == hasVendorId) {
            throw new InvalidDocumentFilterException(
                    "Provide exactly one of vendorName or vendorId");
        }

        List<VendorRecordProjection> records;
        if (hasName) {
            records = vendorDao.searchVendorRecordsByName(vendorName.trim());
        } else {
            records = vendorDao.findVendorRecordsById(
                    VendorIdParser.parse(vendorId));
        }
        return mapper.toVendorDtos(records);
    }

    @Override
    public DocumentVendorInfoDto getVendor(String vendorId) {
        String parsedId = VendorIdParser.parse(vendorId);
        List<DocumentVendorInfoDto> vendors = mapper.toVendorDtos(
                vendorDao.findVendorRecordsById(parsedId));
        if (vendors.isEmpty()) {
            throw new VendorNotFoundException(
                    "Vendor not found: " + vendorId);
        }
        return vendors.get(0);
    }
}
