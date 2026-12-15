
import Api_host from "./Api_utils";

// Get all vendors with search, filters, pagination and sorting
export const getAllVendors = (params) =>
  Api_host.get("/api/admin/vendors/list", {
    params,
  });

// Get vendor details by ID
export const getVendorById = (vendorId) =>
  Api_host.get(`/api/admin/vendors/list/${vendorId}`);
