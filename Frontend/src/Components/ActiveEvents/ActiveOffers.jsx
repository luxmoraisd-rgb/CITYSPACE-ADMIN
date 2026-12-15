import { useCallback, useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid";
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
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import {
  getActiveOffers,
  getActiveOffersDashboard,
} from "../../Api/ActiveOffers";

const formatValidUntil = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getOfferStatusStyle = (raw) => {
  const upper = String(raw || "").trim().toUpperCase();
  if (upper === "ACTIVE") {
    return { label: "Active", bg: "#e8f5ee", color: "#0b6b43" };
  }
  if (upper.includes("EXPIRING")) {
    return { label: "Expiring Soon", bg: "#fff4e5", color: "#b76e00" };
  }
  if (upper === "EXPIRED" || upper === "INACTIVE") {
    return { label: raw, bg: "#fdecec", color: "#b42318" };
  }
  return { label: raw || "-", bg: "#f1f5f9", color: "#475569" };
};

function ActiveOffers() {
  const [offers, setOffers] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [listRes, dashRes] = await Promise.all([
        getActiveOffers({ days: 30, page, size: rowsPerPage }),
        getActiveOffersDashboard(30),
      ]);

      const listData = listRes.data || {};
      const items = Array.isArray(listData.items)
        ? listData.items
        : Array.isArray(listData.content)
          ? listData.content
          : Array.isArray(listData)
            ? listData
            : [];

      setOffers(items);
      setTotalElements(
        typeof listData.totalElements === "number"
          ? listData.totalElements
          : items.length
      );
      setDashboard(dashRes.data || null);
    } catch (err) {
      console.error("Failed to load active offers:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load offers and coupons."
      );
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const summary = dashboard?.summary || {};
  const activeOfferCount =
    summary.activeOffers ??
    offers.filter((item) => String(item.status || "").toUpperCase() === "ACTIVE")
      .length;
  const expiringOfferCount =
    summary.expiringSoon ??
    offers.filter((item) =>
      String(item.status || "").toUpperCase().includes("EXPIRING")
    ).length;
  const totalRedemptions =
    summary.totalRedemptions ??
    offers.reduce((total, item) => total + Number(item.redeemed || 0), 0);

  const typeChartData = Array.isArray(dashboard?.offersByType) &&
    dashboard.offersByType.length > 0
    ? dashboard.offersByType.map((item) => ({
        name: item.label || "Other",
        count: Number(item.value || 0),
      }))
    : [
        {
          name: "Active",
          count: activeOfferCount,
        },
        {
          name: "Expiring Soon",
          count: expiringOfferCount,
        },
      ];

  const discountChartData =
    Array.isArray(dashboard?.offersByDiscountLevel) &&
    dashboard.offersByDiscountLevel.length > 0
      ? dashboard.offersByDiscountLevel.map((item) => ({
          name: item.label || "-",
          count: Number(item.value || 0),
        }))
      : Object.entries(
          offers.reduce((acc, item) => {
            const key = item.discount || "Other";
            acc[key] = (acc[key] || 0) + 1;
            return acc;
          }, {})
        ).map(([name, count]) => ({ name, count }));

  const summaryCards = [
    { label: "Total Offers", value: totalElements, accent: "#1c2434" },
    {
      label: "Total Redemptions",
      value: Number(totalRedemptions).toLocaleString("en-IN"),
      accent: "#855204",
    },
    { label: "Active Offers", value: activeOfferCount, accent: "#0b6b43" },
    { label: "Expiring Soon", value: expiringOfferCount, accent: "#b76e00" },
  ];

  const pageCount = Math.max(1, Math.ceil(totalElements / rowsPerPage));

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

      {/* Main Content Grid */}
      <Grid container spacing={2.5} sx={{ width: "100%", m: 0 }}>
        {/* Live Offers Table */}
        <Grid size={{ xs: 12, lg: 8 }} sx={{ minWidth: 0 }}>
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
                  Live Offers &amp; Coupons
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  disabled={loading}
                  onClick={loadData}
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

              <TableContainer
                component={Paper}
                sx={{ boxShadow: "none", width: "100%", overflowX: "auto" }}
              >
                <Table sx={{ minWidth: 580 }} aria-label="live offers table">
                  <TableHead sx={{ backgroundColor: "#fcf6eb" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, color: "#1c2434" }}>Offer</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700, color: "#1c2434" }}>
                        Type
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700, color: "#1c2434" }}>
                        Discount
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700, color: "#1c2434" }}>
                        Valid Until
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700, color: "#1c2434" }}>
                        Status
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700, color: "#1c2434" }}>
                        Redeemed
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
                    ) : offers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 4, color: "#64748b" }}>
                          No offers or coupons found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      offers.map((row, idx) => {
                        const statusStyle = getOfferStatusStyle(row.status);
                        return (
                          <TableRow
                            key={`${row.id}-${row.code || idx}`}
                            hover
                            sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                          >
                            <TableCell>
                              <Typography
                                variant="body2"
                                sx={{ fontWeight: 600, color: "#1c2434" }}
                              >
                                {row.name || "-"}
                              </Typography>
                              {row.code && (
                                <Chip
                                  label={row.code}
                                  size="small"
                                  sx={{
                                    mt: 0.5,
                                    height: 22,
                                    fontSize: "11px",
                                    fontWeight: 700,
                                    backgroundColor: "#fcf6eb",
                                    color: "#855204",
                                    border: "1px dashed #d9ccb4",
                                  }}
                                />
                              )}
                            </TableCell>

                            <TableCell align="center">{row.type || "-"}</TableCell>
                            <TableCell align="center" sx={{ fontWeight: 600 }}>
                              {row.discount || "-"}
                            </TableCell>
                            <TableCell align="center">
                              {formatValidUntil(row.validUntil)}
                            </TableCell>
                            <TableCell align="center">
                              <Chip
                                label={statusStyle.label}
                                size="small"
                                sx={{
                                  backgroundColor: statusStyle.bg,
                                  color: statusStyle.color,
                                  fontWeight: 600,
                                }}
                              />
                            </TableCell>
                            <TableCell align="center" sx={{ fontWeight: 600 }}>
                              {row.redeemed ?? 0}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {totalElements > 0 && (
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
                    {Math.min((page + 1) * rowsPerPage, totalElements)} of{" "}
                    {totalElements} offers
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
        </Grid>

        {/* Charts Column */}
        <Grid size={{ xs: 12, lg: 4 }} sx={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 2.5 }}>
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
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#1c2434", mb: 1.5 }}>
                Offers by Type
              </Typography>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={typeChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#efe9dc" />
                  <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 12 }} />
                  <Tooltip />
                  <Bar
                    dataKey="count"
                    name="Offers"
                    fill="#0b6b43"
                    barSize={28}
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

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
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#1c2434", mb: 1.5 }}>
                Offers by Discount Level
              </Typography>
              {discountChartData.length === 0 ? (
                <Box
                  sx={{
                    height: 180,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#64748b",
                    fontSize: "13px",
                  }}
                >
                  No discount level data available.
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={discountChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#efe9dc" />
                    <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 12 }} />
                    <Tooltip />
                    <Bar
                      dataKey="count"
                      name="Offers"
                      fill="#855204"
                      barSize={28}
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default ActiveOffers;
