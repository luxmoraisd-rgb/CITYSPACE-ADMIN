import Api_host from "./axios.js";

export const getAnalyticsBookings = (params = { page: 0, size: 100, module: "ALL", status: "ALL" }) =>
  Api_host.get("/api/admin/bookings", { params });

export const getBookingDashboardSummary = () =>
  Api_host.get("/api/admin/bookings/dashboard-summary");
