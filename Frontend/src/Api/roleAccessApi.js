import Api_host from "./axios";

export const getAllRoles = (params = {}) =>
  Api_host.get("/api/admin/roles", { params });

export const createRole = (data) =>
  Api_host.post("/api/admin/roles", data);

export const updateRole = (roleId, data) =>
  Api_host.put(`/api/admin/roles/${encodeURIComponent(roleId)}`, data);

export const deleteRole = (roleId) =>
  Api_host.delete(`/api/admin/roles/${encodeURIComponent(roleId)}`);

export const getAllPermissions = () =>
  Api_host.get("/api/admin/permissions");

export const assignRolePermissions = (roleId, permissionIds) =>
  Api_host.put("/api/admin/role-permissions", {
    roleId,
    permissionIds,
  });

export const getAllAdmins = (params = { page: 0, size: 100 }) =>
  Api_host.get("/api/admin/users", { params });

export const getAdminAccess = (email) =>
  Api_host.get("/api/admin/users/access", {
    params: { email },
    timeout: 5000,
  });

export const createAdmin = (data) =>
  Api_host.post("/api/admin/users", data);

export const updateAdminAccount = (adminId, data) =>
  Api_host.put(`/api/admin/users/${encodeURIComponent(adminId)}`, data);

export const updateAdminStatus = (adminId, status) =>
  Api_host.patch(`/api/admin/users/${encodeURIComponent(adminId)}/status`, null, {
    params: { status },
  });

export const deleteAdminAccount = (adminId) =>
  Api_host.delete(`/api/admin/users/${encodeURIComponent(adminId)}`);
