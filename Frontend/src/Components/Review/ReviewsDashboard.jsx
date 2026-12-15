import { useCallback, useEffect, useMemo, useState } from "react";
import { getReviews } from "../adminsettings/review.js";
import ReviewsTable from "./Reviewstable";
import StatsCards from "./Statscards";
import "./ReviewsDashboard.css";

const mapReview = (item) => {
  const created = item.createdAt ? new Date(item.createdAt) : null;
  const validDate = created && !Number.isNaN(created.getTime());
  const rawStatus = String(item.status || "PENDING").trim();
  const normalizedStatus =
    rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1).toLowerCase();

  return {
    id: item.reviewId,
    user: {
      name: item.userName || item.userId || "Customer",
      username: item.userId ? `ID: ${item.userId}` : "",
      avatar: "",
    },
    event: item.categoryName || item.eventId || item.category || "-",
    category: item.category || "General",
    rating: Number(item.rating ?? 0),
    textReview: item.reviewComment || "-",
    replyComment: item.replyComment || "",
    date: validDate
      ? created.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "-",
    time: validDate
      ? created.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "",
    status: normalizedStatus,
  };
};

export default function ReviewsDashboard() {
  const [reviews, setReviews] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [ratingFilter, setRatingFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadReviews = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError("");
      const data = await getReviews({ page: 0, size: 100 });
      const rawList = Array.isArray(data) ? data : data?.reviews;
      if (!Array.isArray(rawList)) {
        throw new Error("Reviews API returned an unsupported data format.");
      }
      setReviews(rawList.map(mapReview));
      setDashboardStats(data?.dashboard || null);
    } catch (error) {
      setLoadError(
        error.response?.data?.message ||
          error.message ||
          "Unable to load reviews."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const matchingReviews = useMemo(() => {
    if (ratingFilter === "All") return reviews;
    return reviews.filter(
      (review) => Math.round(review.rating) === Number(ratingFilter)
    );
  }, [ratingFilter, reviews]);

  const averageRating =
    dashboardStats?.averageRating != null && ratingFilter === "All"
      ? Number(dashboardStats.averageRating)
      : matchingReviews.length
        ? matchingReviews.reduce((sum, review) => sum + review.rating, 0) /
          matchingReviews.length
        : 0;

  const totalReviews =
    dashboardStats?.totalReviews != null
      ? Number(dashboardStats.totalReviews)
      : reviews.length;

  const pendingReviews =
    dashboardStats?.pendingReviews != null
      ? Number(dashboardStats.pendingReviews)
      : reviews.filter((review) => review.status === "Pending").length;

  return (
    <main className="reviews-dashboard">
      <StatsCards
        reviews={reviews}
        totalReviews={totalReviews}
        pendingReviews={pendingReviews}
        averageRating={averageRating}
        totalReviewsChange={null}
        ratingFilter={ratingFilter}
        onRatingSelect={setRatingFilter}
      />

      <section className="reviews-results" aria-label="Reviews list">
        <div className="reviews-results-heading">
          <h2>Reviews &amp; Ratings</h2>
          <div className="reviews-results-meta">
            <span>{matchingReviews.length} reviews</span>
            <button
              type="button"
              className="reviews-refresh-btn"
              onClick={loadReviews}
              disabled={loading}
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>
        </div>
        <ReviewsTable reviews={matchingReviews} />
      </section>

      {loadError && (
        <p className="reviews-data-note reviews-data-error" role="alert">
          {loadError}
        </p>
      )}
    </main>
  );
}
