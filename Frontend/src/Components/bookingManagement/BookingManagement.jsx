import { Box, Tab, Tabs, Typography } from "@mui/material";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import { Link, Navigate, useLocation } from "react-router-dom";
import AllBookings from "../all_bookings/all_bookings.jsx";
import ConfirmedBookings from "../confirmed/confirmed.jsx";
import CancelledBookings from "../cancelled_booking/cancelled_booking.jsx";
import PendingBookings from "../pending/pending.jsx";
import "./BookingManagement.css";

const basePath = "/admin/dashboard/booking-management";

const bookingPages = [
  { label: "All Bookings", path: `${basePath}/all-bookings` },
  { label: "Confirmed Bookings", path: `${basePath}/confirmed-bookings` },
  { label: "Pending Bookings", path: `${basePath}/pending-bookings` },
  { label: "Cancelled Bookings", path: `${basePath}/cancelled-bookings` },
];

function BookingManagement() {
  const { pathname } = useLocation();
  const page = pathname.split("/").filter(Boolean).pop();

  if (page === "booking-management") {
    return <Navigate to={`${basePath}/all-bookings`} replace />;
  }

  let content;
  switch (page) {
    case "all-bookings":
      content = <AllBookings />;
      break;
    case "confirmed-bookings":
      content = <ConfirmedBookings />;
      break;
    case "pending-bookings":
      content = <PendingBookings />;
      break;
    case "cancelled-bookings":
      content = <CancelledBookings />;
      break;
    default:
      return <Navigate to={`${basePath}/all-bookings`} replace />;
  }

  return (
    <Box className="booking-management">
      <Box component="header" className="booking-management-topbar">
        <Box className="booking-management-location">
          <LocationOnOutlinedIcon aria-hidden="true" />
          <Typography>Tamilnadu</Typography>
        </Box>

        <Tabs
          value={pathname}
          className="booking-management-navigation"
          variant="scrollable"
          scrollButtons="auto"
          aria-label="Booking management pages"
        >
          {bookingPages.map(({ label, path }) => (
            <Tab
              key={path}
              component={Link}
              to={path}
              value={path}
              label={label}
            />
          ))}
        </Tabs>
      </Box>

      <Box className="booking-management-page">{content}</Box>
    </Box>
  );
}

export default BookingManagement;
