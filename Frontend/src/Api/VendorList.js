
import Api_host from "./axios.js";

// Get all vendors with search, filters, pagination and sorting
export const getAllVendors = (params) =>
  Api_host.get("/api/admin/vendor-list", {
    params,
  });

// Get vendor details by ID
export const getVendorById = (vendorId) =>
  Api_host.get(`/api/admin/vendor-list/${encodeURIComponent(vendorId)}`);
