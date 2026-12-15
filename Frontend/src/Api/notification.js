import axiosClient from "./axios.js";

const ADMIN_API_PATH = "/api/admin";

const notificationApi = {
  async getGateways() {
    const response = await axiosClient.get(`${ADMIN_API_PATH}/notification-settings/gateways`);
    return response.data;
  },

  async updateGateway(channel, gateway) {
    const response = await axiosClient.put(
      `${ADMIN_API_PATH}/notification-settings/gateways/${encodeURIComponent(channel)}`,
      gateway,
    );
    return response.data;
  },

  async getApiKeys(params = {}) {
    const response = await axiosClient.get(
      `${ADMIN_API_PATH}/notification-settings/api-keys`,
      { params },
    );
    return response.data;
  },

  async createApiKey(apiKey) {
    const response = await axiosClient.post(
      `${ADMIN_API_PATH}/notification-settings/api-keys`,
      apiKey,
    );
    return response.data;
  },

  async revokeApiKey(apiKeyId) {
    const response = await axiosClient.put(
      `${ADMIN_API_PATH}/notification-settings/api-keys/${apiKeyId}/revoke`,
    );
    return response.data;
  },

  async deleteApiKey(apiKeyId) {
    const response = await axiosClient.delete(
      `${ADMIN_API_PATH}/notification-settings/api-keys/${apiKeyId}`,
    );
    return response.data;
  },
};

export default notificationApi;