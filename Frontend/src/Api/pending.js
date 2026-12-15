import apiHost from "./axios.js";

export const getPENDING = async (params = {}, signal) => {
  const response = await apiHost.get("/api/admin/bookings/pending", {
    params,
    signal,
  });

  return response.data;
};