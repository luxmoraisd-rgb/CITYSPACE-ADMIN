import { useCallback, useEffect, useMemo, useState } from "react";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import CircularProgress from "@mui/material/CircularProgress";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";

import { getAnalyticsBookings } from "../../Api/Report";

const formatDateLabel = (rawDate) => {
  if (!rawDate) return "Unscheduled";
  const parsed = new Date(`${String(rawDate).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return String(rawDate);
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function Report() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const allItems = [];
      let currentPage = 0;
      let totalPages = 1;

      while (currentPage < totalPages && currentPage < 20) {
        const response = await getAnalyticsBookings({
          page: currentPage,
          size: 100,
          module: "ALL",
          status: "ALL",
        });
        const payload = response.data || {};
        const items = Array.isArray(payload.items)
          ? payload.items
          : Array.isArray(payload.data)
            ? payload.data
            : Array.isArray(payload)
              ? payload
              : [];
        allItems.push(...items);
        totalPages = typeof payload.totalPages === "number" ? payload.totalPages : 1;
        currentPage += 1;
      }

      setBookings(allItems);
    } catch (err) {
      console.error("Failed to load booking analytics:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load analytics data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const { dailyRows, totals } = useMemo(() => {
    const byDate = new Map();
    let confirmedTotal = 0;
    let pendingTotal = 0;
    let cancelledTotal = 0;
    let revenueTotal = 0;

    bookings.forEach((item) => {
      const rawDate = item.bookingDate ? String(item.bookingDate).slice(0, 10) : "";
      const sortKey = rawDate || "0000-00-00";
      const label = formatDateLabel(rawDate);

      if (!byDate.has(sortKey)) {
        byDate.set(sortKey, {
          sortKey,
          date: label,
          confirmed: 0,
          pending: 0,
          cancelled: 0,
          totalBooking: 0,
          revenue: 0,
        });
      }

      const bucket = byDate.get(sortKey);
      const status = String(item.bookingStatus || "").trim().toUpperCase();
      const amount = Number(item.amount || 0);

      if (status === "CONFIRMED" || status === "COMPLETED" || status === "SUCCESS") {
        bucket.confirmed += 1;
        confirmedTotal += 1;
        bucket.revenue += amount;
        revenueTotal += amount;
      } else if (status === "PENDING") {
        bucket.pending += 1;
        pendingTotal += 1;
      } else if (status === "CANCELLED" || status === "CANCELED") {
        bucket.cancelled += 1;
        cancelledTotal += 1;
      }

      bucket.totalBooking += 1;
    });

    const sortedRows = [...byDate.values()].sort((a, b) =>
      a.sortKey.localeCompare(b.sortKey)
    );

    return {
      dailyRows: sortedRows,
      totals: {
        totalBookings: bookings.length,
        confirmed: confirmedTotal,
        pending: pendingTotal,
        cancelled: cancelledTotal,
        revenue: revenueTotal,
      },
    };
  }, [bookings]);

  const tableRows = useMemo(
    () => [...dailyRows].reverse(),
    [dailyRows]
  );

  const pageCount = Math.max(1, Math.ceil(tableRows.length / rowsPerPage));
  const pagedRows = tableRows.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const summaryCards = [
    { label: "Total Bookings", value: totals.totalBookings, accent: "#1c2434" },
    { label: "Confirmed", value: totals.confirmed, accent: "#0b6b43" },
    { label: "Pending", value: totals.pending, accent: "#b76e00" },
    {
      label: "Confirmed Revenue",
      value: `₹ ${totals.revenue.toLocaleString("en-IN")}`,
      accent: "#855204",
    },
  ];

  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 2.5,
      }}
    >
      {error && (
        <Typography
          role="alert"
          sx={{
            p: 1.75,
            borderRadius: "12px",
            backgroundColor: "#fdecec",
            color: "#b42318",
            fontSize: "14px",
          }}
        >
          {error}
        </Typography>
      )}

      {/* Summary KPI Cards */}
      <Grid container spacing={2} sx={{ width: "100%", m: 0 }}>
        {summaryCards.map((card) => (
          <Grid key={card.label} size={{ xs: 12, sm: 6, md: 3 }} sx={{ minWidth: 0 }}>
            <Card
              sx={{
                height: "100%",
                width: "100%",
                boxSizing: "border-box",
                backgroundColor: "#ffffff",
                border: "1px solid #ebe2ce",
                borderRadius: "14px",
                boxShadow: "none",
              }}
            >
              <CardContent sx={{ p: 2.25 }}>
                <Typography variant="body2" sx={{ color: "#64748b", mb: 0.75 }}>
                  {card.label}
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 700, color: card.accent }}>
                  {card.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Bar Chart Card */}
      <Card
        sx={{
          width: "100%",
          boxSizing: "border-box",
          backgroundColor: "#ffffff",
          border: "1px solid #ebe2ce",
          borderRadius: "14px",
          boxShadow: "none",
        }}
      >
        <CardContent sx={{ p: 2.5 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 1,
              mb: 2,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#1c2434" }}>
              Booking Analytics
            </Typography>
            <Button
              size="small"
              variant="outlined"
              disabled={loading}
              onClick={loadAnalytics}
              sx={{
                textTransform: "none",
                borderColor: "#d9ccb4",
                color: "#1c2434",
                "&:hover": { borderColor: "#855204", backgroundColor: "#fcf6eb" },
              }}
            >
              {loading ? "Loading..." : "Refresh"}
            </Button>
          </Box>

          {loading ? (
            <Box
              sx={{
                height: 300,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CircularProgress size={28} />
            </Box>
          ) : dailyRows.length === 0 ? (
            <Box
              sx={{
                height: 220,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#64748b",
                fontSize: "14px",
              }}
            >
              No booking analytics data found.
            </Box>
          ) : (
            <Box sx={{ width: "100%", height: 340 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyRows} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#efe9dc" />
                  <XAxis dataKey="date" tick={{ fill: "#64748b", fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar
                    barSize={42}
                    dataKey="confirmed"
                    name="Confirmed"
                    stackId="a"
                    fill="#0b6b43"
                    radius={[0, 0, 0, 0]}
                  />
                  <Bar
                    barSize={42}
                    dataKey="pending"
                    name="Pending"
                    stackId="a"
                    fill="#d99a1e"
                  />
                  <Bar
                    barSize={42}
                    dataKey="cancelled"
                    name="Cancelled"
                    stackId="a"
                    fill="#b42318"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Daily Data Table */}
      <Card
        sx={{
          width: "100%",
          boxSizing: "border-box",
          backgroundColor: "#ffffff",
          border: "1px solid #ebe2ce",
          borderRadius: "14px",
          boxShadow: "none",
          overflow: "hidden",
        }}
      >
        <CardContent sx={{ p: 0, "&:last-child": { pb: 0 } }}>
          <Box
            sx={{
              px: 2.5,
              py: 2,
              borderBottom: "1px solid #f1ece0",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#1c2434" }}>
              Daily Breakdown
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b" }}>
              {tableRows.length} {tableRows.length === 1 ? "day" : "days"}
            </Typography>
          </Box>

          <TableContainer component={Paper} sx={{ boxShadow: "none", width: "100%", overflowX: "auto" }}>
            <Table sx={{ minWidth: 620 }} aria-label="daily booking analytics table">
              <TableHead sx={{ backgroundColor: "#fcf6eb" }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, color: "#1c2434" }}>Date</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, color: "#1c2434" }}>
                    Confirmed
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, color: "#1c2434" }}>
                    Pending
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, color: "#1c2434" }}>
                    Cancelled
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, color: "#1c2434" }}>
                    Total Bookings
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: "#1c2434" }}>
                    Revenue (₹)
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                      <CircularProgress size={24} />
                    </TableCell>
                  </TableRow>
                ) : pagedRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4, color: "#64748b" }}>
                      No daily booking records found.
                    </TableCell>
                  </TableRow>
                ) : (
                  pagedRows.map((row) => (
                    <TableRow
                      key={row.sortKey}
                      hover
                      sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                    >
                      <TableCell sx={{ fontWeight: 600, color: "#1c2434" }}>
                        {row.date}
                      </TableCell>
                      <TableCell align="center" sx={{ color: "#0b6b43", fontWeight: 600 }}>
                        {row.confirmed}
                      </TableCell>
                      <TableCell align="center" sx={{ color: "#b76e00", fontWeight: 600 }}>
                        {row.pending}
                      </TableCell>
                      <TableCell align="center" sx={{ color: "#b42318", fontWeight: 600 }}>
                        {row.cancelled}
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600, color: "#1c2434" }}>
                        {row.totalBooking}
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, color: "#1c2434" }}>
                        ₹ {row.revenue.toLocaleString("en-IN")}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {tableRows.length > 0 && (
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1.5,
                px: 2.5,
                py: 2,
                borderTop: "1px solid #ebe2ce",
                color: "#6e695e",
                fontSize: "12px",
              }}
            >
              <span>
                Showing {page * rowsPerPage + 1} -{" "}
                {Math.min((page + 1) * rowsPerPage, tableRows.length)} of{" "}
                {tableRows.length} days
              </span>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                <Button
                  size="small"
                  variant="outlined"
                  disabled={page <= 0 || loading}
                  onClick={() => setPage((prev) => Math.max(0, prev - 1))}
                  sx={{
                    textTransform: "none",
                    borderColor: "#ded4be",
                    color: "#374151",
                    fontSize: "12px",
                    minWidth: "auto",
                    px: 1.5,
                    py: 0.5,
                  }}
                >
                  Previous
                </Button>
                <span>
                  Page {page + 1} of {pageCount}
                </span>
                <Button
                  size="small"
                  variant="outlined"
                  disabled={page + 1 >= pageCount || loading}
                  onClick={() => setPage((prev) => prev + 1)}
                  sx={{
                    textTransform: "none",
                    borderColor: "#ded4be",
                    color: "#374151",
                    fontSize: "12px",
                    minWidth: "auto",
                    px: 1.5,
                    py: 0.5,
                  }}
                >
                  Next
                </Button>
              </Box>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}

export default Report;
