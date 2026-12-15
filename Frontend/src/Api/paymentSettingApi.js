import { get, patch, post, put, remove } from "./http";

const settingsPath = "/admin/payment-settings";

export const getPaymentGateway = () => get(`${settingsPath}/gateway`);
export const createPaymentGateway = (body) =>
  post(`${settingsPath}/gateway`, body);
export const updatePaymentGateway = (body) =>
  put(`${settingsPath}/gateway`, body);
export const setPaymentGatewayStatus = (gatewayEnabled) =>
  patch(`${settingsPath}/gateway/status`, { gatewayEnabled });
export const testPaymentGatewayConnection = () =>
  post(`${settingsPath}/gateway/test-connection`);

export const getPaymentCurrencySettings = () =>
  get(`${settingsPath}/currency`);
export const createPaymentCurrencySettings = (body) =>
  post(`${settingsPath}/currency`, body);
export const updatePaymentCurrencySettings = (settingsId, body) =>
  put(`${settingsPath}/currency/${settingsId}`, body);

export const getAcceptedCurrencies = () =>
  get(`${settingsPath}/currencies`);
export const getAcceptedCurrency = (currencyId) =>
  get(`${settingsPath}/currencies/${currencyId}`);
export const createAcceptedCurrency = (body) =>
  post(`${settingsPath}/currencies`, body);
export const updateAcceptedCurrency = (currencyId, body) =>
  put(`${settingsPath}/currencies/${currencyId}`, body);
export const deleteAcceptedCurrency = (currencyId) =>
  remove(`${settingsPath}/currencies/${currencyId}`);
export const setAcceptedCurrencyStatus = (currencyId, status) =>
  patch(`${settingsPath}/currencies/${currencyId}/status`, { status });

export const getTaxSettings = () => get(`${settingsPath}/tax`);
export const createTaxSettings = (body) =>
  post(`${settingsPath}/tax`, body);
export const updateTaxSettings = (body) =>
  put(`${settingsPath}/tax`, body);

export const getTaxRates = () => get(`${settingsPath}/tax/rates`);
export const getTaxRate = (taxRateId) =>
  get(`${settingsPath}/tax/rates/${taxRateId}`);
export const createTaxRate = (body) =>
  post(`${settingsPath}/tax/rates`, body);
export const updateTaxRate = (taxRateId, body) =>
  put(`${settingsPath}/tax/rates/${taxRateId}`, body);
export const deleteTaxRate = (taxRateId) =>
  remove(`${settingsPath}/tax/rates/${taxRateId}`);
export const setTaxRateStatus = (taxRateId, status) =>
  patch(`${settingsPath}/tax/rates/${taxRateId}/status`, { status });
