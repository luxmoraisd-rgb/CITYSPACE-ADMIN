import Api_host from "./axios.js";

export const ActiveEventApi = (days = 30) =>
  Api_host.get("/api/admin/active-events", {
    params: { days },
  });