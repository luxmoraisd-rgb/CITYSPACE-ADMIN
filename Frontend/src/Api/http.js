import axios from "axios";

const http = axios.create({
  baseURL: "/api",
});

export const get = async (path, params) =>
  (await http.get(path, { params })).data;

export const getBlob = async (path, params) =>
  (await http.get(path, { params, responseType: "blob" })).data;

export const post = async (path, body) =>
  (await http.post(path, body)).data;

export const put = async (path, body) =>
  (await http.put(path, body)).data;

export const patch = async (path, params, body) =>
  (await http.patch(path, body, { params })).data;

export const remove = async (path) =>
  (await http.delete(path)).data;
