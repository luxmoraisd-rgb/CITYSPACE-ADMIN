import axiosClient from "../../Api/axios.js";

const unwrap = (response) => response.data?.data ?? response.data;

export async function getReviews(params = { page: 0, size: 100 }) {
  const response = await axiosClient.get("/api/admin/reviews", { params });
  return unwrap(response);
}

export async function updateReview(reviewId, payload) {
  const response = await axiosClient.put(
    `/api/admin/reviews/${encodeURIComponent(reviewId)}`,
    payload
  );
  return unwrap(response);
}
