import { useEffect, useMemo, useState } from "react";
import { getReviews } from "../adminsettings/review.js";
import FiltersBar from "./Filtersbar";
import ReviewsTable from "./Reviewstable";
import StatsCards from "./Statscards";
import "./ReviewsDashboard.css";

function isInDateRange(date, range, selectedDate, selectedMonth) {
  if (range === "All") return true;

  const dateOnly = typeof date === "string" ? date.slice(0, 10) : "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) return false;

  if (range === "specific-date") return dateOnly === selectedDate;
  if (range === "specific-month") return dateOnly.slice(0, 7) === selectedMonth;

  const reviewDate = new Date(`${dateOnly}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (range === "today") return reviewDate.getTime() === today.getTime();
  if (range === "week") {
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    return reviewDate >= startOfWeek && reviewDate <= today;
  }
  if (range === "month") {
    return (
      reviewDate.getFullYear() === today.getFullYear() &&
      reviewDate.getMonth() === today.getMonth()
    );
  }
  return true;
}

export default function ReviewsDashboard({ email }) {
  const [reviews, setReviews] = useState([]);
  const [totalReviewsChange, setTotalReviewsChange] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [ratingFilter, setRatingFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateRange, setDateRange] = useState("All");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;

    getReviews()
      .then((data) => {
        const records = Array.isArray(data) ? data : data?.reviews;
        if (!Array.isArray(records)) {
          throw new Error("Reviews API returned an unsupported data format.");
        }
        if (!active) return;
        setReviews(records);
        setTotalReviewsChange(data?.stats?.totalReviewsChange ?? null);
      })
      .catch((error) => {
        if (active) {
          setLoadError(error.message || "Unable to load reviews.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const matchingReviews = useMemo(() => {
    const query = search.trim().toLowerCase();
    return reviews.filter((review) => {
      const matchesSearch =
        !query ||
        [review.user.name, review.user.username, review.event, review.textReview]
          .some((value) => value.toLowerCase().includes(query));

      return (
        matchesSearch &&
        (categoryFilter === "All" || review.category === categoryFilter) &&
        (ratingFilter === "All" || Math.floor(review.rating) === Number(ratingFilter)) &&
        (statusFilter === "All" || review.status === statusFilter) &&
        isInDateRange(review.date, dateRange, selectedDate, selectedMonth)
      );
    });
  }, [
    categoryFilter,
    dateRange,
    ratingFilter,
    reviews,
    search,
    selectedDate,
    selectedMonth,
    statusFilter,
  ]);

  const averageRating = matchingReviews.length
    ? matchingReviews.reduce((sum, review) => sum + review.rating, 0) /
      matchingReviews.length
    : 0;
  const pendingReviews = reviews.filter((review) => review.status === "Pending").length;

  return (
    <main className="reviews-dashboard">
      <header className="reviews-heading">
        <div>
          <p className="reviews-eyebrow">ADMIN PORTAL / REVIEWS &amp; RATINGS</p>
          <h1>Reviews &amp; Ratings</h1>
          <p>Review customer feedback and ratings.</p>
        </div>
        <span className="reviews-account">{email}</span>
      </header>

      <FiltersBar
        search={search}
        setSearch={setSearch}
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
        ratingFilter={ratingFilter}
        setRatingFilter={setRatingFilter}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        dateRange={dateRange}
        setDateRange={setDateRange}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        selectedMonth={selectedMonth}
        setSelectedMonth={setSelectedMonth}
      />

      <StatsCards
        reviews={matchingReviews}
        totalReviews={reviews.length}
        pendingReviews={pendingReviews}
        averageRating={averageRating}
        totalReviewsChange={totalReviewsChange}
        ratingFilter={ratingFilter}
        onRatingSelect={setRatingFilter}
      />

      <section className="reviews-results" aria-label="Reviews list">
        <div className="reviews-results-heading">
          <h2>Reviews &amp; Ratings</h2>
          <span>{matchingReviews.length} reviews</span>
        </div>
        <ReviewsTable reviews={matchingReviews} />
      </section>

      {loading && <p className="reviews-data-note">Loading reviews…</p>}
      {loadError && (
        <p className="reviews-data-note" role="alert">
          {loadError}
        </p>
      )}
    </main>
  );
}
