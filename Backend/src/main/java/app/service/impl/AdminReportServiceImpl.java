package app.service.impl;

import app.dao.AdminReportDao;
import app.dao.CategoryCharts;
import app.dto.*;
import app.export.ExportFormat;
import app.export.ReportWriter;
import app.service.AdminReportService;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class AdminReportServiceImpl implements AdminReportService {
    private final AdminReportDao reportDao;
    private final ReportWriter reportWriter;

    public AdminReportServiceImpl(AdminReportDao reportDao, ReportWriter reportWriter) {
        this.reportDao = reportDao;
        this.reportWriter = reportWriter;
    }

    private void validateFilter(ReportFilter filter) {
        if (filter == null) throw new IllegalArgumentException("Report filter is required");
        filter.validate();
        if (filter.startDate == null || filter.endDate == null) {
            throw new IllegalArgumentException("startDate and endDate are required");
        }
    }

    @Override
    public VendorDashboardResponse getVendorDashboard(ReportFilter filter) {
        validateFilter(filter);
        VendorDashboardResponse response = new VendorDashboardResponse();
        response.setSummary(reportDao.vendorSummary(filter));
        response.setMonthlyTrend(reportDao.monthlyTrend(filter));
        CategoryCharts charts = reportDao.categoryCharts(filter);
        response.setBookingsByCategory(charts.getBreakdown());
        response.setBookingStatusBreakdown(charts.getStatuses());
        response.setTopVendors(reportDao.topVendors(filter));
        response.setAcquisitionSources(reportDao.acquisitionSources(filter));
        response.setVendorDetails(reportDao.vendorDetails(filter, 0, 10, "totalEarningsInr", "DESC"));
        return response;
    }

    @Override
    public VendorSummaryResponse getVendorSummary(ReportFilter filter) {
        validateFilter(filter);
        return reportDao.vendorSummary(filter);
    }

    @Override
    public List<VendorMonthlyTrend> getVendorMonthlyTrend(ReportFilter filter) {
        validateFilter(filter);
        return reportDao.monthlyTrend(filter);
    }

    @Override
    public VendorDetailsPage getVendorDetails(ReportFilter filter, int page, int size, String sortBy, String direction) {
        validateFilter(filter);
        return reportDao.vendorDetails(filter, page, size, sortBy, direction);
    }

    @Override
    public SalesDashboardResponse getSalesDashboard(ReportFilter filter) {
        validateFilter(filter);
        SalesDashboardResponse response = new SalesDashboardResponse();
        response.setSummary(reportDao.salesSummary(filter));
        response.setSalesByCategory(reportDao.salesByCategory(filter));
        List<SalesItemRow> items = reportDao.salesItems(filter);
        response.setItemPerformances(items);
        response.setTopSellingItems(items.stream().limit(10).toList());
        return response;
    }

    @Override
    public SalesSummaryResponse getSalesSummary(ReportFilter filter) {
        validateFilter(filter);
        return reportDao.salesSummary(filter);
    }

    @Override
    public List<SalesItemRow> getSalesItems(ReportFilter filter) {
        validateFilter(filter);
        return reportDao.salesItems(filter);
    }

    @Override
    public List<AvailableReportRow> getAvailableReports(ReportFilter filter, int page, int size) {
        validateFilter(filter);
        return reportDao.availableReports(filter, page, size);
    }

    @Override
    public GeneratedReportResponse generateReport(GenerateReportRequest request) {
        validateFilter(request);
        ExportFormat format = ExportFormat.parse(request.getFormat());
        ReportKind kind = ReportKind.parse(request.reportCategory);
        Map<String, List<Map<String, Object>>> sections = new LinkedHashMap<>();
        switch (kind) {
            case VENDOR -> sections.put("Vendors", reportDao.vendorHistory(request));
            case SALES, REVENUE -> sections.put("Sales items", reportDao.salesItems(request).stream().map(AdminReportServiceImpl::toMap).toList());
            case BOOKING -> sections.put("Bookings", reportDao.bookingRows(request));
            case USER -> sections.put("Users", reportDao.userRows(request));
            case ALL -> {
                sections.put("Vendors", reportDao.vendorHistory(request));
                sections.put("Sales items", reportDao.salesItems(request).stream().map(AdminReportServiceImpl::toMap).toList());
                sections.put("Bookings", reportDao.bookingRows(request));
                sections.put("Users", reportDao.userRows(request));
            }
        }
        byte[] payload = reportWriter.write(format, sections);
        UUID id = reportDao.saveExport(request, kind, format.name(), payload);
        GeneratedReportResponse response = new GeneratedReportResponse();
        response.setId(id);
        response.setDownloadUrl("/api/admin/reports/exports/" + id + "/download");
        return response;
    }

    private static Map<String, Object> toMap(SalesItemRow item) {
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("rank", item.getRank());
        row.put("itemId", item.getItemId());
        row.put("itemName", item.getItemName());
        row.put("category", item.getCategory());
        row.put("paidBookingCount", item.getPaidBookingCount());
        row.put("unitsSold", item.getUnitsSold());
        row.put("salesInr", item.getSalesInr());
        row.put("averageOrderValueInr", item.getAverageOrderValueInr());
        row.put("promotionSalesInr", item.getPromotionSalesInr());
        row.put("rating", item.getRating());
        return row;
    }

    @Override
    public Map<String, Object> downloadReport(UUID id) {
        return reportDao.download(id).orElseThrow(() -> new IllegalArgumentException("Report not found: " + id));
    }
}
