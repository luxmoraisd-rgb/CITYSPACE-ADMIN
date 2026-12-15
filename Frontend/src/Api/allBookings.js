import apiHost from "./axios.js";

export const getAllBookings = async (params = {}) => {
  const response = await apiHost.get("/api/admin/bookings", {
    params,
  });

  return response.data;
};