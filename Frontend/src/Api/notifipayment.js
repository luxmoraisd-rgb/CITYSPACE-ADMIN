import axiosClient from "./axios.js";

const ADMIN_API_PATH = "/api/admin";

const paymentApi = {
  async getGatewayConfig() {
    const response = await axiosClient.get(`${ADMIN_API_PATH}/payment-settings/gateway`);
    return response.data;
  },

  async createGatewayConfig(config) {
    const response = await axiosClient.post(`${ADMIN_API_PATH}/payment-settings/gateway`, config);
    return response.data;
  },

  async updateGatewayConfig(config) {
    const response = await axiosClient.put(`${ADMIN_API_PATH}/payment-settings/gateway`, config);
    return response.data;
  },

  async updateGatewayStatus(gatewayEnabled) {
    const response = await axiosClient.patch(
      `${ADMIN_API_PATH}/payment-settings/gateway/status`,
      null,
      { params: { gatewayEnabled } },
    );
    return response.data;
  },

  async testGatewayConnection() {
    const response = await axiosClient.post(
      `${ADMIN_API_PATH}/payment-settings/gateway/test-connection`,
    );
    return response.data;
  },

  async getTaxSettings() {
    const response = await axiosClient.get(`${ADMIN_API_PATH}/payment-settings/tax`);
    return response.data;
  },

  async createTaxSettings(settings) {
    const response = await axiosClient.post(`${ADMIN_API_PATH}/payment-settings/tax`, settings);
    return response.data;
  },

  async updateTaxSettings(settings) {
    const response = await axiosClient.put(`${ADMIN_API_PATH}/payment-settings/tax`, settings);
    return response.data;
  },

  async getTaxRates() {
    const response = await axiosClient.get(`${ADMIN_API_PATH}/payment-settings/tax/rates`);
    return response.data;
  },

  async createTaxRate(taxRate) {
    const response = await axiosClient.post(
      `${ADMIN_API_PATH}/payment-settings/tax/rates`,
      taxRate,
    );
    return response.data;
  },

  async updateTaxRate(taxRateId, taxRate) {
    const response = await axiosClient.put(
      `${ADMIN_API_PATH}/payment-settings/tax/rates/${taxRateId}`,
      taxRate,
    );
    return response.data;
  },

  async deleteTaxRate(taxRateId) {
    const response = await axiosClient.delete(
      `${ADMIN_API_PATH}/payment-settings/tax/rates/${taxRateId}`,
    );
    return response.data;
  },

  async updateTaxRateStatus(taxRateId, status) {
    const response = await axiosClient.patch(
      `${ADMIN_API_PATH}/payment-settings/tax/rates/${taxRateId}/status`,
      null,
      { params: { status } },
    );
    return response.data;
  },

  async getAcceptedCurrencies() {
    const response = await axiosClient.get(`${ADMIN_API_PATH}/payment-settings/currencies`);
    return response.data;
  },

  async createAcceptedCurrency(currency) {
    const response = await axiosClient.post(
      `${ADMIN_API_PATH}/payment-settings/currencies`,
      currency,
    );
    return response.data;
  },

  async updateAcceptedCurrency(currencyId, currency) {
    const response = await axiosClient.put(
      `${ADMIN_API_PATH}/payment-settings/currencies/${currencyId}`,
      currency,
    );
    return response.data;
  },

  async deleteAcceptedCurrency(currencyId) {
    const response = await axiosClient.delete(
      `${ADMIN_API_PATH}/payment-settings/currencies/${currencyId}`,
    );
    return response.data;
  },

  async updateAcceptedCurrencyStatus(currencyId, status) {
    const response = await axiosClient.patch(
      `${ADMIN_API_PATH}/payment-settings/currencies/${currencyId}/status`,
      null,
      { params: { status } },
    );
    return response.data;
  },

  async getCurrencySettings() {
    const response = await axiosClient.get(`${ADMIN_API_PATH}/payment-settings/currency`);
    return response.data;
  },

  async createCurrencySettings(settings) {
    const response = await axiosClient.post(
      `${ADMIN_API_PATH}/payment-settings/currency`,
      settings,
    );
    return response.data;
  },

  async updateCurrencySettings(settingsId, settings) {
    const response = await axiosClient.put(
      `${ADMIN_API_PATH}/payment-settings/currency/${settingsId}`,
      settings,
    );
    return response.data;
  },
};

export default paymentApi;