import axiosClient from "./axios.js";

const notificationApi = {
  async getGateways() {
    const response = await axiosClient.get("notification-settings/gateways");
    return response.data;
  },

  async updateGateway(channel, gateway) {
    const response = await axiosClient.put(
      `notification-settings/gateways/${encodeURIComponent(channel)}`,
      gateway,
    );
    return response.data;
  },

  async getApiKeys(params = {}) {
    const response = await axiosClient.get(
      "notification-settings/api-keys",
      { params },
    );
    return response.data;
  },

  async createApiKey(apiKey) {
    const response = await axiosClient.post(
      "notification-settings/api-keys",
      apiKey,
    );
    return response.data;
  },

  async revokeApiKey(apiKeyId) {
    const response = await axiosClient.put(
      `notification-settings/api-keys/${apiKeyId}/revoke`,
    );
    return response.data;
  },

  async deleteApiKey(apiKeyId) {
    const response = await axiosClient.delete(
      `notification-settings/api-keys/${apiKeyId}`,
    );
    return response.data;
  },
};

export default notificationApi;