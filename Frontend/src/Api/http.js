import axiosClient from "./axios.js";

const apiPath = (path) =>
  path.startsWith("/api/")
    ? path
    : `/api${path.startsWith("/") ? "" : "/"}${path}`;

export const get = async (path, params) =>
  (await axiosClient.get(apiPath(path), { params })).data;

export const getBlob = async (path, params) =>
  (await axiosClient.get(apiPath(path), { params, responseType: "blob" })).data;

export const post = async (path, body) =>
  (await axiosClient.post(apiPath(path), body)).data;

export const put = async (path, body) =>
  (await axiosClient.put(apiPath(path), body)).data;

export const patch = async (path, params, body) =>
  (await axiosClient.patch(apiPath(path), body, { params })).data;

export const remove = async (path) =>
  (await axiosClient.delete(apiPath(path))).data;
