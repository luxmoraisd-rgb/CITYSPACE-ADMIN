import axiosClient from "../../Api/axios.js";

const unwrap = (response) => response.data?.data ?? response.data;

export async function getReviews(params = {}) {
  const response = await axiosClient.get("reviews/", { params });
  return unwrap(response);
}
