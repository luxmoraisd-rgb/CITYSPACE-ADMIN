import Api_host from "./axios";

export const getAllUsers = (params = {}) =>
  Api_host.get("/api/admin/getallusers", { params });

export const getUserDetails = (userId) =>
  Api_host.get(`/api/admin/user/${encodeURIComponent(userId)}`);

export const updateUserStatus = (userId, action) =>
  Api_host.put(`/api/admin/user/${encodeURIComponent(userId)}/status`, {
    action,
  });

export const deleteUserAccount = (userId) =>
  Api_host.delete(`/api/admin/user/${encodeURIComponent(userId)}`);

export const getUserBookingSummary = (userId, params = {}) =>
  Api_host.get(
    `/api/admin/user/${encodeURIComponent(userId)}/booking-summary`,
    { params }
  );

export const getUserPayments = (userId, params = {}) =>
  Api_host.get(`/api/admin/user/${encodeURIComponent(userId)}/payments`, {
    params,
  });
