import { useEffect, useRef, useState } from "react";
import "./Filtersbar.css";

const FiltersBar = ({
  search,
  setSearch,
  categoryFilter,
  setCategoryFilter,
  ratingFilter,
  setRatingFilter,
  statusFilter,
  setStatusFilter,
  dateRange,
  setDateRange,
  selectedDate,
  setSelectedDate,
  selectedMonth,
  setSelectedMonth,
}) => {
  const [dateDialogOpen, setDateDialogOpen] = useState(false);
  const [draftMode, setDraftMode] = useState("specific-date");
  const [draftDate, setDraftDate] = useState(selectedDate);
  const [draftMonth, setDraftMonth] = useState(selectedMonth);
  const dateDialogRef = useRef(null);

  useEffect(() => {
    const dialog = dateDialogRef.current;
    if (!dialog) return;

    if (dateDialogOpen && !dialog.open) dialog.showModal();
    if (!dateDialogOpen && dialog.open) dialog.close();
  }, [dateDialogOpen]);

  const openDateDialog = () => {
    setDraftMode(
      dateRange === "specific-month" ? "specific-month" : "specific-date",
    );
    setDraftDate(selectedDate);
    setDraftMonth(selectedMonth);
    setDateDialogOpen(true);
  };

  const applyCalendarFilter = (event) => {
    event.preventDefault();

    if (draftMode === "specific-date") {
      if (!draftDate) return;
      setSelectedDate(draftDate);
      setSelectedMonth("");
    } else {
      if (!draftMonth) return;
      setSelectedMonth(draftMonth);
      setSelectedDate("");
    }

    setDateRange(draftMode);
    setDateDialogOpen(false);
  };

  const selectedCalendarLabel = dateRange === "specific-date" && selectedDate
    ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString()
    : dateRange === "specific-month" && selectedMonth
      ? new Date(`${selectedMonth}-01T00:00:00`).toLocaleDateString(undefined, {
        month: "long",
        year: "numeric",
      })
      : "";

  return (
    <div className="filters-bar">
      <div className="search-box">
        <svg
          className="search-icon"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          placeholder="Search by User name, event name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="filters-right">
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="All">Categories</option>
          <option value="Dining">Dining</option>
          <option value="Events">Events</option>
          <option value="Stores">Stores</option>
          <option value="Activities">Activities</option>
          <option value="Play">Play</option>
        </select>

        <select
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
        >
          <option value="All">All Rating</option>
          <option value="5">5 Stars</option>
          <option value="4">4 Stars</option>
          <option value="3">3 Stars</option>
          <option value="2">2 Stars</option>
          <option value="1">1 Star</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Approved">Approved</option>
          <option value="Pending">Pending</option>
          <option value="Rejected">Rejected</option>
        </select>

        <select
          value={dateRange}
          onChange={(event) => {
            setDateRange(event.target.value);
            setSelectedDate("");
            setSelectedMonth("");
          }}
        >
          <option value="All">Date Range</option>
          <option value="today">Today</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          {dateRange === "specific-date" && (
            <option value="specific-date">Selected date</option>
          )}
          {dateRange === "specific-month" && (
            <option value="specific-month">Selected month</option>
          )}
        </select>

        <button
          type="button"
          className="calendar-filter-trigger"
          aria-label="Open calendar to filter by date or month"
          title="Filter by date or month"
          onClick={openDateDialog}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M16 3v4M8 3v4M3 11h18" />
          </svg>
        </button>
        {selectedCalendarLabel && <span className="calendar-filter-summary">{selectedCalendarLabel}</span>}
      </div>

      <dialog
        ref={dateDialogRef}
        className="calendar-filter-dialog"
        aria-labelledby="calendar-filter-dialog-title"
        onCancel={() => setDateDialogOpen(false)}
        onClose={() => setDateDialogOpen(false)}
      >
        <form onSubmit={applyCalendarFilter}>
          <div className="calendar-filter-dialog-heading">
            <div>
              <h2 id="calendar-filter-dialog-title">Filter reviews by date</h2>
              <p>Choose a day or a month and year.</p>
            </div>
            <button
              type="button"
              className="date-dialog-close"
              aria-label="Close calendar filter"
              onClick={() => setDateDialogOpen(false)}
            >
              ×
            </button>
          </div>

          <div className="calendar-filter-mode" role="group" aria-label="Calendar filter type">
            <button
              type="button"
              aria-pressed={draftMode === "specific-date"}
              className={draftMode === "specific-date" ? "is-active" : ""}
              onClick={() => setDraftMode("specific-date")}
            >
              Specific date
            </button>
            <button
              type="button"
              aria-pressed={draftMode === "specific-month"}
              className={draftMode === "specific-month" ? "is-active" : ""}
              onClick={() => setDraftMode("specific-month")}
            >
              Month and year
            </button>
          </div>

          <div className="calendar-filter-fields">
            {draftMode === "specific-date" ? (
              <label htmlFor="reviews-specific-date">
                Select date
                  <input
                    id="reviews-specific-date"
                    type="date"
                    value={draftDate}
                    onChange={(event) => setDraftDate(event.target.value)}
                    required
                  />
              </label>
            ) : (
              <label htmlFor="reviews-specific-month">
                Select month and year
                <input
                  id="reviews-specific-month"
                  type="month"
                  value={draftMonth}
                  onChange={(event) => setDraftMonth(event.target.value)}
                  required
                />
              </label>
            )}
          </div>

          <div className="calendar-filter-dialog-actions">
            <button
              type="button"
              className="date-dialog-cancel"
              onClick={() => setDateDialogOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="date-dialog-apply"
              disabled={
                draftMode === "specific-date" ? !draftDate : !draftMonth
              }
            >
              Apply
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
};

export default FiltersBar;