import { useEffect, useState } from "react";

import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";

import { Avatar } from "@mui/material";

import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";

import Grid from "@mui/material/Grid";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";

import { getAllVendors, getVendorById } from "../../Api/VendorList";

const formatJoinedDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyle = (rawStatus) => {
  const normalized = String(rawStatus || "").trim().toUpperCase();
  if (normalized === "ACTIVE") {
    return { label: "Active", bg: "#e8f5ee", color: "#0b6b43" };
  }
  if (normalized === "PENDING" || normalized === "PENDING_VERIFICATION") {
    return { label: "Pending", bg: "#fff4e5", color: "#b76e00" };
  }
  if (normalized === "BLOCKED") {
    return { label: "Blocked", bg: "#fdecec", color: "#b42318" };
  }
  return { label: rawStatus || "Unknown", bg: "#f1f5f9", color: "#475569" };
};

const formatPhone = (countryCode, mobileNumber) => {
  if (!mobileNumber) return "-";
  return countryCode ? `${countryCode} ${mobileNumber}` : mobileNumber;
};

const formatCategories = (categories) => {
  if (!Array.isArray(categories) || categories.length === 0) return "-";
  const labels = categories
    .map((item) => item?.categoryName || item?.parentCategory)
    .filter(Boolean);
  return [...new Set(labels)].join(", ") || "-";
};

function VendorList() {
  const [vendors, setVendors] = useState([]);
  const [summary, setSummary] = useState({
    totalVendors: 0,
    activeAccounts: 0,
    pendingVerification: 0,
    blockedAccounts: 0,
  });
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;

  const [selectedVendor, setSelectedVendor] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const handleCardClick = (selectedStatus) => {
    setStatus(selectedStatus);
    setPage(0);
  };

  useEffect(() => {
    let active = true;

    const loadVendors = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAllVendors({
          search: "",
          status,
          category: "ALL",
          city: "ALL",
          page,
          size: rowsPerPage,
          sort: "NEWEST",
        });

        if (!active) return;

        const data = response.data || {};
        const items = Array.isArray(data.items)
          ? data.items
          : Array.isArray(data)
            ? data
            : [];

        setVendors(items);
        setTotalElements(
          typeof data.totalElements === "number" ? data.totalElements : items.length
        );

        if (data.summary) {
          setSummary({
            totalVendors: data.summary.totalVendors ?? 0,
            activeAccounts: data.summary.activeAccounts ?? 0,
            pendingVerification: data.summary.pendingVerification ?? 0,
            blockedAccounts: data.summary.blockedAccounts ?? 0,
          });
        }
      } catch (apiError) {
        if (!active) return;
        console.error("Error loading vendors:", apiError);
        setError(
          apiError.response?.data?.message ||
            apiError.message ||
            "Failed to load vendors"
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadVendors();
    return () => {
      active = false;
    };
  }, [status, page, rowsPerPage]);

  const handleViewVendor = async (row) => {
    setSelectedVendor(row);
    try {
      setDetailLoading(true);
      const res = await getVendorById(row.vendorId);
      if (res?.data) {
        setSelectedVendor(res.data);
      }
    } catch (detailError) {
      console.error("Error fetching vendor details:", detailError);
    } finally {
      setDetailLoading(false);
    }
  };

  if (selectedVendor) {
    const displayName =
      selectedVendor.vendorName ||
      selectedVendor.contactName ||
      selectedVendor.username ||
      selectedVendor.vendorId;
    const statusStyle = getStatusStyle(selectedVendor.status);

    return (
      <Box sx={{ width: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 2 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#1c2434" }}>
              Vendor Details
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b" }}>
              {selectedVendor.vendorId}
            </Typography>
          </Box>
          <Button
            variant="outlined"
            onClick={() => setSelectedVendor(null)}
            sx={{
              borderColor: "#d9ccb4",
              color: "#1c2434",
              textTransform: "none",
              "&:hover": { borderColor: "#0c4a34", backgroundColor: "#f8fafc" },
            }}
          >
            Back to Vendors
          </Button>
        </Box>

        <Card
          sx={{
            border: "1px solid #ebe2ce",
            borderRadius: "14px",
            boxShadow: "none",
          }}
        >
          <CardContent sx={{ p: 3 }}>
            {detailLoading && (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                <CircularProgress size={16} />
                <Typography variant="body2" color="text.secondary">
                  Refreshing details...
                </Typography>
              </Box>
            )}

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 2,
                mb: 3,
              }}
            >
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar
                  variant="rounded"
                  sx={{
                    width: 48,
                    height: 48,
                    bgcolor: "#e8f5ee",
                    color: "#0b6b43",
                    fontWeight: 700,
                  }}
                >
                  {String(displayName || "V")
                    .trim()
                    .split(/\s+/)
                    .map((word) => word[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: "#1c2434" }}>
                    {displayName}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#64748b" }}>
                    @{selectedVendor.username || "-"}
                  </Typography>
                </Box>
              </Stack>

              <Chip
                label={statusStyle.label}
                sx={{
                  backgroundColor: statusStyle.bg,
                  color: statusStyle.color,
                  fontWeight: 600,
                }}
              />
            </Box>

            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="caption" sx={{ color: "#64748b" }}>
                  Contact Name
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600, color: "#1c2434" }}>
                  {selectedVendor.contactName || "-"}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="caption" sx={{ color: "#64748b" }}>
                  Email
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600, color: "#1c2434" }}>
                  {selectedVendor.email || "-"}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="caption" sx={{ color: "#64748b" }}>
                  Mobile Number
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600, color: "#1c2434" }}>
                  {formatPhone(selectedVendor.countryCode, selectedVendor.mobileNumber)}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="caption" sx={{ color: "#64748b" }}>
                  City
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600, color: "#1c2434" }}>
                  {selectedVendor.city || "-"}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="caption" sx={{ color: "#64748b" }}>
                  Joined On
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600, color: "#1c2434" }}>
                  {formatJoinedDate(selectedVendor.joinedAt)}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Typography variant="caption" sx={{ color: "#64748b" }}>
                  Categories
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600, color: "#1c2434" }}>
                  {formatCategories(selectedVendor.categories)}
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Box>
    );
  }

  const summaryCards = [
    {
      key: "ALL",
      count: summary.totalVendors,
      title: "Total Vendors",
      subtitle: "Across all Categories",
      accent: "#0c4a34",
    },
    {
      key: "ACTIVE",
      count: summary.activeAccounts,
      title: "Active Vendors",
      subtitle: "Accepting Bookings",
      accent: "#0b6b43",
    },
    {
      key: "PENDING",
      count: summary.pendingVerification,
      title: "Pending Approvals",
      subtitle: "Awaiting Review",
      accent: "#b76e00",
    },
    {
      key: "BLOCKED",
      count: summary.blockedAccounts,
      title: "Blocked Vendors",
      subtitle: "Restricted Access",
      accent: "#b42318",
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
      {/* Dashboard Summary Cards */}
      <Grid container spacing={2} sx={{ width: "100%", m: 0 }}>
        {summaryCards.map((card) => {
          const isSelected = status === card.key;
          return (
            <Grid key={card.key} size={{ xs: 12, sm: 6, md: 3 }} sx={{ minWidth: 0 }}>
              <Card
                onClick={() => handleCardClick(card.key)}
                sx={{
                  height: "100%",
                  width: "100%",
                  boxSizing: "border-box",
                  backgroundColor: "#ffffff",
                  border: isSelected
                    ? `2px solid ${card.accent}`
                    : "1px solid #ebe2ce",
                  borderRadius: "14px",
                  boxShadow: "none",
                  cursor: "pointer",
                  transition: "box-shadow 0.2s ease, border-color 0.2s ease",
                  "&:hover": {
                    boxShadow: "0 4px 14px rgba(15, 23, 42, 0.08)",
                  },
                }}
              >
                <CardContent sx={{ p: 2.25 }}>
                  <Typography
                    variant="h4"
                    sx={{ fontWeight: 700, color: "#1c2434", mb: 0.5 }}
                  >
                    {card.count}
                  </Typography>
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 600, color: "#1c2434" }}
                  >
                    {card.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#64748b", mt: 0.25 }}>
                    {card.subtitle}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Vendor Table */}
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
          {error && (
            <Typography
              role="alert"
              sx={{
                p: 2,
                color: "#b42318",
                backgroundColor: "#fdecec",
                borderBottom: "1px solid #f5c2c7",
              }}
            >
              {error}
            </Typography>
          )}

          <TableContainer
            component={Paper}
            sx={{ boxShadow: "none", width: "100%", overflowX: "auto" }}
          >
            <Table sx={{ minWidth: 680 }} aria-label="vendor list table">
              <TableHead sx={{ backgroundColor: "#fcf6eb" }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, color: "#1c2434" }}>
                    Vendor Account
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#1c2434" }}>
                    Contact Details
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#1c2434" }}>
                    Category
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#1c2434" }}>
                    City
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, color: "#1c2434" }}>
                    Status
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, color: "#1c2434" }}>
                    Joining Date
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, color: "#1c2434" }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      <CircularProgress size={24} />
                    </TableCell>
                  </TableRow>
                ) : vendors.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4, color: "#64748b" }}>
                      No vendors found.
                    </TableCell>
                  </TableRow>
                ) : (
                  vendors.map((row) => {
                    const displayName =
                      row.vendorName || row.contactName || row.username || "-";
                    const statusStyle = getStatusStyle(row.status);
                    const initials = String(displayName)
                      .trim()
                      .split(/\s+/)
                      .map((word) => word[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase();

                    return (
                      <TableRow
                        key={row.vendorId}
                        hover
                        sx={{
                          "&:last-child td, &:last-child th": { border: 0 },
                          cursor: "pointer",
                        }}
                        onClick={() => handleViewVendor(row)}
                      >
                        <TableCell>
                          <Stack direction="row" spacing={1.5} alignItems="center">
                            <Avatar
                              variant="rounded"
                              sx={{
                                width: 34,
                                height: 34,
                                bgcolor: "#e8f5ee",
                                color: "#0b6b43",
                                fontSize: 13,
                                fontWeight: 700,
                              }}
                            >
                              {initials || "V"}
                            </Avatar>
                            <Box>
                              <Typography
                                variant="body2"
                                sx={{ fontWeight: 600, color: "#1c2434" }}
                              >
                                {displayName}
                              </Typography>
                              <Typography variant="caption" sx={{ color: "#64748b" }}>
                                {row.vendorId}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" sx={{ color: "#1c2434" }}>
                            {row.contactName || "-"}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ color: "#64748b", display: "block" }}
                          >
                            {row.email || "-"}
                          </Typography>
                          <Typography variant="caption" sx={{ color: "#64748b" }}>
                            {formatPhone(row.countryCode, row.mobileNumber)}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" sx={{ color: "#1c2434" }}>
                            {formatCategories(row.categories)}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" sx={{ color: "#1c2434" }}>
                            {row.city || "-"}
                          </Typography>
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

                        <TableCell align="center">
                          <Typography variant="body2" sx={{ color: "#1c2434" }}>
                            {formatJoinedDate(row.joinedAt)}
                          </Typography>
                        </TableCell>

                        <TableCell
                          align="center"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleViewVendor(row)}
                            sx={{
                              textTransform: "none",
                              borderColor: "#d9ccb4",
                              color: "#0c4a34",
                              "&:hover": {
                                borderColor: "#0c4a34",
                                backgroundColor: "#e8f5ee",
                              },
                            }}
                          >
                            View
                          </Button>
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
                {totalElements} vendors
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
                  Page {page + 1} of {Math.max(1, Math.ceil(totalElements / rowsPerPage))}
                </span>
                <Button
                  size="small"
                  variant="outlined"
                  disabled={
                    page + 1 >= Math.max(1, Math.ceil(totalElements / rowsPerPage)) ||
                    loading
                  }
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

export default VendorList;
