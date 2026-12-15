import axios from "axios";

const configuredApiUrl =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_ADMIN_API_URL ||
  import.meta.env.VITE_AUTH_API_URL ||
  "http://localhost:8080";

const baseURL = configuredApiUrl
  .replace(/\/(?:api\/admin|api\/auth|api)\/?$/, "")
  .replace(/\/+$/, "");

const axiosClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

export default axiosClient;
