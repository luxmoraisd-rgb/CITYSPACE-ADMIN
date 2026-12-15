import React, { useEffect, useState } from "react";
import "./all_bookings.css";
import { getAllBookings } from "../../Api/allBookings.js";

function AllBookings() {

    const [bookingData, setBookingData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);

    const recordsPerPage = 5;

    // Fetch bookings from backend
    const fetchBookings = async () => {
        try {
            setLoading(true);
            setError("");

            const params = {
                page: currentPage - 1,
                size: recordsPerPage,
                module: "ALL",
                status: "ALL"
            };

            const response = await getAllBookings(params);

            setBookingData(response.items || []);
            setTotalPages(response.totalPages || 0);
            setTotalElements(response.totalElements || 0);

        } catch (err) {
            console.error("Booking API Error:", err);
            setError("Unable to load bookings");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, [currentPage]);

    // Date formatting
    const formatDate = (date) => {

        if (!date) return "-";

        return new Date(`${date}T00:00:00`)
            .toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            });
    };

    const formatTime = (time) => {
        if (!time) return "-";
        return String(time).slice(0, 8);
    };

    const startIndex = (currentPage - 1) * recordsPerPage;

    return (
        <div className="all-bookings-page">

            {/* Booking Table */}
            <div className="booking-table-container">

                <table className="booking-table">

                    <thead>
                        <tr>
                            <th>Booking ID</th>
                            <th>Module</th>
                            <th>Type</th>
                            <th>User</th>
                            <th>Event Name</th>
                            <th>Date & Time</th>
                            <th>Amount</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>

                        {loading ? (

                            <tr>
                                <td colSpan="8" className="no-bookings">
                                    Loading bookings...
                                </td>
                            </tr>

                        ) : error ? (

                            <tr>
                                <td colSpan="8" className="no-bookings">
                                    {error}
                                </td>
                            </tr>

                        ) : bookingData.length > 0 ? (

                            bookingData.map((booking, index) => (

                                <tr key={`${booking.module || "booking"}-${booking.bookingId}-${index}`}>

                                    <td className="booking-id">
                                        {booking.bookingId}
                                    </td>

                                    <td>{booking.module}</td>

                                    <td>
                                        <span
                                            className={`booking-type ${
                                                booking.module?.toLowerCase() || ""
                                            }`}
                                        >
                                            {booking.bookingType}
                                        </span>
                                    </td>

                                    <td>{booking.userName}</td>

                                    <td>
                                        <div className="event-name">
                                            {booking.subjectName}
                                        </div>

                                        <small>
                                            {booking.subjectDescription}
                                        </small>
                                    </td>

                                    <td>
                                        <div>
                                            {formatDate(booking.bookingDate)}
                                        </div>

                                        <small>
                                            {formatTime(booking.bookingTime)}
                                        </small>
                                    </td>

                                    <td>
                                        {booking.amount == null
                                            ? "-"
                                            : Number(booking.amount)
                                                .toLocaleString("en-IN")}
                                    </td>

                                    <td>
                                        <span
                                            className={`booking-status ${
                                                booking.bookingStatus?.toLowerCase() || ""
                                            }`}
                                        >
                                            {booking.bookingStatus}
                                        </span>
                                    </td>

                                </tr>

                            ))

                        ) : (

                            <tr>
                                <td colSpan="8" className="no-bookings">
                                    No bookings found
                                </td>
                            </tr>

                        )}

                    </tbody>

                </table>

            </div>

            {/* Pagination */}
            <div className="booking-pagination">

                <span>
                    Showing {totalElements === 0 ? 0 : startIndex + 1}
                    {" - "}
                    {Math.min(startIndex + recordsPerPage, totalElements)}
                    {" of "}
                    {totalElements} bookings
                </span>

                <div className="pagination-buttons">

                    <button
                        disabled={currentPage <= 1 || loading}
                        onClick={() => setCurrentPage(currentPage - 1)}
                    >
                        Previous
                    </button>

                    <span>
                        Page {totalPages === 0 ? 0 : currentPage}
                        {" of "}
                        {totalPages}
                    </span>

                    <button
                        disabled={currentPage >= totalPages || loading}
                        onClick={() => setCurrentPage(currentPage + 1)}
                    >
                        Next
                    </button>

                </div>

            </div>

        </div>
    );
}

export default AllBookings;