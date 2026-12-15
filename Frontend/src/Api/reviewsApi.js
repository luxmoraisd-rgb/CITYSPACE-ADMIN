import { get, put } from "./http";

const reviewsPath = "/admin/reviews";

export const getReviews = (params) => get(reviewsPath, params);
export const getReview = (reviewId) =>
  get(`${reviewsPath}/${encodeURIComponent(reviewId)}`);
export const updateReview = (reviewId, body) =>
  put(`${reviewsPath}/${encodeURIComponent(reviewId)}`, body);
