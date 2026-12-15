import Api_host from "./Api_utils";

// Get active offers with date filter and pagination
export const getActiveOffers = (params) =>
  Api_host.get("/api/admin/active-offers", {
    params,
  });

// Get active offers dashboard data
export const getActiveOffersDashboard = (days = 30) =>
  Api_host.get("/api/admin/active-offers/dashboard", {
    params: {
      days,
    },
  });