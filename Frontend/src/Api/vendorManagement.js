import apiClient from './axios.js';

const unwrap = (response) => response.data.data;

export const getVendorDashboard = async () =>
  unwrap(await apiClient.get('/api/admin/vendors/count'));

export const getVendors = async (params = {}) =>
  unwrap(await apiClient.get('/api/admin/vendors', { params }));

export const getVendor = async (vendorId, category) =>
  unwrap(await apiClient.get(`/api/admin/vendors/${encodeURIComponent(vendorId)}`, {
    params: { category }
  }));

export const blockVendor = async (request) =>
  unwrap(await apiClient.put('/api/admin/vendors/block', request));

export const unblockVendor = async (request) =>
  unwrap(await apiClient.put('/api/admin/vendors/unblock', request));

export const getVendorHistory = async (params = {}) =>
  unwrap(await apiClient.get('/api/admin/vendors/history', { params }));

export const getMonthlyVendorHistory = async (params) =>
  unwrap(await apiClient.get('/api/admin/vendors/history/monthly', { params }));
