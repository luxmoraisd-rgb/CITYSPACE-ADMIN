import { get, getBlob } from "./http";

const paymentsPath = "/admin/payments";

export const getTransactionSummary = () =>
  get(`${paymentsPath}/transactions/summary`);

export const getTransactionTrends = (params) =>
  get(`${paymentsPath}/transactions/trends`, params);

export const getTransactions = (params) =>
  get(`${paymentsPath}/transactions`, params);

export const getSuccessfulPaymentSummary = () =>
  get(`${paymentsPath}/successful/summary`);

export const getSuccessfulPaymentTrends = (params) =>
  get(`${paymentsPath}/successful/trends`, params);

export const getSuccessfulPaymentMethods = (params) =>
  get(`${paymentsPath}/successful/methods`, params);

export const getSuccessfulPayments = (params) =>
  get(`${paymentsPath}/successful`, params);

export const exportSuccessfulPayments = (params) =>
  getBlob(`${paymentsPath}/successful/export`, params);

export const getFailedPaymentSummary = () =>
  get(`${paymentsPath}/failed/summary`);

export const getFailedPaymentErrors = (params) =>
  get(`${paymentsPath}/failed/errors`, params);

export const getFailedPaymentInsights = (params) =>
  get(`${paymentsPath}/failed/insights`, params);

export const getFailedPayments = (params) =>
  get(`${paymentsPath}/failed`, params);

export const getFailedPaymentRecovery = () =>
  get(`${paymentsPath}/failed/recovery`);

export const exportFailedPayments = (params) =>
  getBlob(`${paymentsPath}/failed/export`, params);
