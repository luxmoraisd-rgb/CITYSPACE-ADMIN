
import { useEffect, useState } from "react";

import {
  Alert,
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Button,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  InputAdornment,
} from "@mui/material";

import DownloadIcon from "@mui/icons-material/Download";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import SearchIcon from "@mui/icons-material/Search";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import PaymentTopbar from "./PaymentTopbar";
import {
  exportFailedPayments,
  getFailedPaymentErrors,
  getFailedPaymentInsights,
  getFailedPaymentRecovery,
  getFailedPaymentSummary,
  getFailedPayments,
} from "../../Api/paymentApi";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  LabelList,
} from "recharts";

import "./FailedPayments.css";

// Error code colors
const getErrorColor = (code) => {
  if (code === "insufficient_funds") return "#ed6064";
  if (code === "gateway_timeout") return "#1765bc";
  if (code === "authentication_required") return "#a2b35d";
  if (code === "expired_card") return "#a2b35d";
  if (code === "do_not_honor") return "#ed6064";

  return "#e68a13";
};

const formatNumber = (value) =>
  Number(value ?? 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });

const formatChange = (value, suffix = "%") => {
  const numericValue = Number(value ?? 0);
  return `${numericValue > 0 ? "+" : ""}${formatNumber(numericValue)}${suffix}`;
};

const toIsoDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getStartDate = (range, today) => {
  if (range === "all") {
    return null;
  }

  const start = new Date(today);
  start.setDate(start.getDate() - Number(range) + 1);
  start.setHours(0, 0, 0, 0);
  return start;
};

function FailedPayments() {
  const [dateRange, setDateRange] = useState("30");
  const [summary, setSummary] = useState(null);
  const [insights, setInsights] = useState(null);
  const [recovery, setRecovery] = useState(null);
  const [errorCodeData, setErrorCodeData] = useState([]);
  const [failedPaymentData, setFailedPaymentData] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [showAll, setShowAll] = useState(false);

  const rowsPerPage = 5;

  const today = new Date();
  const startDate = getStartDate(dateRange, today);

  useEffect(() => {
    let active = true;
    const requestDate = new Date();
    const requestStartDate = getStartDate(dateRange, requestDate);
    const params = {
      startDate: requestStartDate ? toIsoDate(requestStartDate) : undefined,
      endDate: toIsoDate(requestDate),
      page: 0,
      size: 100,
    };

    Promise.all([
      getFailedPaymentSummary(),
      getFailedPaymentErrors(params),
      getFailedPaymentInsights(params),
      getFailedPaymentRecovery(),
      getFailedPayments(params),
    ])
      .then(([summaryResponse, errors, insightsResponse, recoveryResponse, page]) => {
        if (!active) return;

        setSummary(summaryResponse);
        setInsights(insightsResponse);
        setRecovery(recoveryResponse);
        setErrorCodeData(
          errors.map((item) => ({
            code: item.errorCode || "unknown",
            description: item.errorDescription || "",
            count: Number(item.occurrenceCount ?? 0),
            color: getErrorColor(item.errorCode),
          }))
        );
        setFailedPaymentData(
          page.failedPayments.map((payment) => ({
            id: payment.transactionId || payment.paymentId || "—",
            date: payment.paymentDate,
            customer: payment.customerName || "—",
            method: payment.paymentType || "—",
            amount: Number(payment.amount ?? 0),
            errorCode: payment.errorCode || "unknown",
            nextStep: payment.recommendedNextStep || "—",
            rangeDate: payment.paymentDate?.slice(0, 10) || "",
          }))
        );
        setLoadError("");
      })
      .catch((error) => {
        if (active) {
          setLoadError(
            error.response?.data?.message ||
              error.message ||
              "Could not load failed payments."
          );
        }
      });

    return () => {
      active = false;
    };
  }, [dateRange]);

  const summaryData = [
    {
      title: "Failed attempts",
      value: summary ? formatNumber(summary.totalFailedAttempts) : "—",
      change: summary
        ? `${formatChange(summary.failedAttemptsGrowth)} vs last 30 days`
        : "—",
      positive: false,
    },
    {
      title: "Failed rate",
      value: summary ? `${formatNumber(summary.failedPaymentRate)}%` : "—",
      change: summary
        ? `${formatChange(summary.failedPaymentRateChange, " pts")} vs last 30 days`
        : "—",
      positive: false,
    },
    {
      title: "Revenue at risk",
      value: summary ? `₹ ${formatNumber(summary.revenueAtRisk)}` : "—",
      change: summary
        ? `${formatChange(summary.revenueAtRiskGrowth)} vs last 30 days`
        : "—",
      positive: false,
    },
    {
      title: "Recovery by retry",
      value: recovery ? `${formatNumber(recovery.recoveryPercentage)}%` : "—",
      change: summary
        ? `${formatChange(summary.recoveryRateChange, " pts")} vs last 30 days`
        : "—",
      positive: Number(summary?.recoveryRateChange ?? 0) >= 0,
    },
  ];

  // Search and date filtering
  const filteredPayments = failedPaymentData.filter((item) => {
    const itemDate = new Date(item.rangeDate + "T00:00:00");

    const matchesDate =
      (!startDate || itemDate >= startDate) && itemDate <= today;

    const searchValue = search.toLowerCase();

    const matchesSearch =
      item.id.toLowerCase().includes(searchValue) ||
      item.customer.toLowerCase().includes(searchValue) ||
      item.method.toLowerCase().includes(searchValue) ||
      item.errorCode.toLowerCase().includes(searchValue) ||
      item.nextStep.toLowerCase().includes(searchValue);

    return matchesDate && matchesSearch;
  });

  const totalPages = Math.ceil(
    filteredPayments.length / rowsPerPage
  );

  const displayedPayments = showAll
    ? filteredPayments
    : filteredPayments.slice(
        page * rowsPerPage,
        (page + 1) * rowsPerPage
      );

  // Time formatting
  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  // Currency formatting
  const formatAmount = (amount) => {
    return amount.toLocaleString("en-IN");
  };

  // Export CSV
  const handleExport = async () => {
    try {
      const file = await exportFailedPayments({
        startDate: startDate ? toIsoDate(startDate) : undefined,
        endDate: toIsoDate(today),
        page: 0,
        size: 100,
      });
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = "failed-payments.csv";
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setLoadError(
        error.response?.data?.message ||
          error.message ||
          "Could not export failed payments."
      );
    }
  };

  const handleDateChange = (event) => {
    setDateRange(event.target.value);
    setPage(0);
    setShowAll(false);
  };

  const handleSearch = (event) => {
    setSearch(event.target.value);
    setPage(0);
  };

  return (
    <Box className="failed-payment-page">

      <PaymentTopbar />

      {/* Main Content */}
      <Box className="failed-payment-content">

        {/* Heading */}
        <Box className="failed-heading-row">

          <Box>
            <Typography className="failed-title">
              Failed Payments
            </Typography>

            <Typography className="failed-subtitle">
              Declined or errored payment attempts and error codes.
            </Typography>
          </Box>

          <Box className="failed-heading-actions">
            <TextField
              select
              size="small"
              value={dateRange}
              onChange={handleDateChange}
              className="failed-date-select"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarMonthIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            >
              <MenuItem value="7">Last 7 Days</MenuItem>
              <MenuItem value="30">Last 30 Days</MenuItem>
              <MenuItem value="90">Last 90 Days</MenuItem>
              <MenuItem value="all">All Time</MenuItem>
            </TextField>

            <Button
              variant="contained"
              startIcon={<DownloadIcon />}
              onClick={handleExport}
              className="failed-export-button"
            >
              Export CSV
            </Button>

          </Box>

        </Box>

        {loadError && <Alert severity="error">{loadError}</Alert>}

        {/* Summary Cards */}
        <Grid container spacing={2} className="failed-summary-grid">

          {summaryData.map((item, index) => (

            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>

              <Card className="failed-summary-card">

                <CardContent>

                  <Typography className="failed-summary-label">
                    {item.title}
                  </Typography>

                  <Typography className="failed-summary-value">
                    {item.value}
                  </Typography>

                  <Chip
                    label={item.change}
                    size="small"
                    className={
                      item.positive
                        ? "failed-positive-chip"
                        : "failed-negative-chip"
                    }
                  />

                </CardContent>

              </Card>

            </Grid>

          ))}

        </Grid>

        {/* Error Chart and Insight */}
        <Grid container spacing={2} className="failed-chart-grid">

          {/* Error Codes Bar Chart */}
          <Grid size={{ xs: 12, md: 12 }}>

            <Card className="error-chart-card">

              <CardContent>

                <Typography className="error-chart-title">
                  Top error codes
                </Typography>

                <Typography className="error-chart-subtitle">
                  {insights
                    ? `${insights.mostFrequentErrorDescription} · ${formatNumber(insights.retryOpportunities)} retry opportunities`
                    : "Most frequent codes returned by issuers and the gateway"}
                </Typography>

                <Box className="error-chart-content">

                  <Box className="error-label-list">

                    {errorCodeData.map((item) => (

                      <Box
                        className="error-label-item"
                        key={item.code}
                      >
                        <Typography className="error-code-name">
                          {item.code}
                        </Typography>

                        <Typography className="error-code-description">
                          {item.description}
                        </Typography>
                      </Box>

                    ))}

                  </Box>

                  <Box className="error-bar-chart">

                    <ResponsiveContainer width="100%" height="100%">

                      <BarChart
                        data={errorCodeData}
                        layout="vertical"
                        margin={{
                          top: 0,
                          right: 35,
                          left: 0,
                          bottom: 0,
                        }}
                      >

                        <CartesianGrid
                          horizontal={false}
                          vertical={false}
                        />

                        <XAxis
                          type="number"
                          hide
                          domain={[0, "dataMax"]}
                        />

                        <YAxis
                          type="category"
                          dataKey="code"
                          hide
                          width={0}
                        />

                        <Tooltip
                          formatter={(value) => [
                            value,
                            "Failed attempts",
                          ]}
                          labelFormatter={(label) => label}
                        />

                        <Bar
                          dataKey="count"
                          barSize={13}
                          background={{
                            fill: "#dce2e0",
                            radius: 4,
                          }}
                          radius={[3, 3, 3, 3]}
                        >

                          {errorCodeData.map((item) => (

                            <Cell
                              key={item.code}
                              fill={item.color}
                            />

                          ))}

                          <LabelList
                            dataKey="count"
                            position="right"
                            fill="#303a36"
                            fontSize={10}
                            fontWeight={600}
                          />

                        </Bar>

                      </BarChart>

                    </ResponsiveContainer>

                  </Box>

                </Box>

              </CardContent>

            </Card>

          </Grid>

        </Grid>

        {/* Recent Failed Attempts */}
        <Card className="recent-failed-card">

          <Box className="recent-failed-header">

            <Box>
              <Typography className="recent-failed-title">
                Recent failed attempts
              </Typography>

              <Typography className="recent-failed-subtitle">
                Latest declined or errored payments
              </Typography>
            </Box>

            <Button
              className="view-all-failed"
              onClick={() => {
                setShowAll(!showAll);
                setPage(0);
              }}
            >
              {showAll ? "Show less" : "View all failed payments"}
            </Button>

          </Box>

          {/* Search */}
          <Box className="failed-search-box">

            <TextField
              size="small"
              placeholder="Search transaction, customer or error code"
              value={search}
              onChange={handleSearch}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />

          </Box>

          {/* Table */}
          <TableContainer>

            <Table className="failed-payment-table">

              <TableHead>

                <TableRow>
                  <TableCell>Time</TableCell>
                  <TableCell>Transaction</TableCell>
                  <TableCell>Customer</TableCell>
                  <TableCell>Method</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Error Code</TableCell>
                  <TableCell>Next Step</TableCell>
                </TableRow>

              </TableHead>

              <TableBody>

                {displayedPayments.length > 0 ? (

                  displayedPayments.map((item) => (

                    <TableRow key={item.id}>

                      <TableCell>
                        {formatTime(item.date)}
                      </TableCell>

                      <TableCell>
                        {item.id}
                      </TableCell>

                      <TableCell>
                        {item.customer}
                      </TableCell>

                      <TableCell>
                        {item.method}
                      </TableCell>

                      <TableCell>
                        {formatAmount(item.amount)}
                      </TableCell>

                      <TableCell>

                        <Chip
                          label={item.errorCode}
                          size="small"
                          className="error-status-chip"
                          sx={{
                            backgroundColor: getErrorColor(item.errorCode),
                          }}
                        />

                      </TableCell>

                      <TableCell>
                        {item.nextStep}
                      </TableCell>

                    </TableRow>

                  ))

                ) : (

                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      No failed payments found.
                    </TableCell>
                  </TableRow>

                )}

              </TableBody>

            </Table>

          </TableContainer>

          {/* Pagination */}
          {!showAll && (

            <Box className="failed-pagination">

              <Typography>
                Showing{" "}
                {filteredPayments.length === 0
                  ? 0
                  : page * rowsPerPage + 1}
                {" - "}
                {Math.min(
                  (page + 1) * rowsPerPage,
                  filteredPayments.length
                )}
                {" of "}
                {filteredPayments.length} failed attempts
              </Typography>

              <Box className="failed-pagination-buttons">

                <IconButton
                  disabled={page === 0}
                  onClick={() => setPage((prev) => prev - 1)}
                >
                  <ChevronLeftIcon />
                </IconButton>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index
                ).map((number) => (

                  <Button
                    key={number}
                    className={
                      page === number ? "failed-active-page" : ""
                    }
                    onClick={() => setPage(number)}
                  >
                    {number + 1}
                  </Button>

                ))}

                <IconButton
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage((prev) => prev + 1)}
                >
                  <ChevronRightIcon />
                </IconButton>

              </Box>

            </Box>

          )}

        </Card>

      </Box>

    </Box>
  );
}

export default FailedPayments;
