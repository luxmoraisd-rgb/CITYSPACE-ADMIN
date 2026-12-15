
import { useEffect, useState } from "react";

import {
  Alert,
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  IconButton,
  InputAdornment,
} from "@mui/material";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import PercentIcon from "@mui/icons-material/Percent";
import DownloadIcon from "@mui/icons-material/Download";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import SearchIcon from "@mui/icons-material/Search";
import PaymentTopbar from "./PaymentTopbar";
import {
  exportSuccessfulPayments,
  getSuccessfulPaymentMethods,
  getSuccessfulPaymentSummary,
  getSuccessfulPaymentTrends,
  getSuccessfulPayments,
} from "../../Api/paymentApi";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import "./SuccessfullPayments.css";

const pieColors = [
  "#075b3e",
  "#e51e26",
  "#c52b70",
  "#713d5f",
];

const formatNumber = (value) =>
  Number(value ?? 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });

const formatChange = (value) => {
  const numericValue = Number(value ?? 0);
  return `${numericValue > 0 ? "+" : ""}${formatNumber(numericValue)}%`;
};

const toIsoDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatChartDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });

function SuccessfulPayments() {
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - 29);
    return toIsoDate(date);
  });
  const [endDate, setEndDate] = useState(() => toIsoDate(new Date()));

  const [summary, setSummary] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [paymentMethodData, setPaymentMethodData] = useState([]);
  const [paymentRows, setPaymentRows] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);

  const rowsPerPage = 4;

  useEffect(() => {
    let active = true;
    const dateParams = {
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    };
    const listParams = {
      ...dateParams,
      page: 0,
      size: 100,
      sortBy: "paymentDate",
      sortDirection: "DESC",
    };

    Promise.all([
      getSuccessfulPaymentSummary(),
      getSuccessfulPaymentTrends({
        ...dateParams,
        period: "DAILY",
      }),
      getSuccessfulPaymentMethods(dateParams),
      getSuccessfulPayments(listParams),
    ])
      .then(([summaryResponse, trends, methods, paymentsResponse]) => {
        if (!active) return;

        setSummary(summaryResponse);
        setTrendData(
          trends.map((trend) => ({
            date: formatChartDate(trend.periodStart),
            payments: Number(trend.successfulPayments ?? 0),
          }))
        );
        setPaymentMethodData(
          methods.map((method) => ({
            name: method.paymentType || "Other",
            value: Number(method.percentage ?? 0),
            count: Number(method.totalPayments ?? 0),
          }))
        );
        setPaymentRows(
          paymentsResponse.payments.map((payment) => ({
            date: payment.paymentDate,
            transactionId: payment.transactionId || "—",
            orderId: payment.orderId || "—",
            name: payment.customerName || "—",
            method: payment.paymentType || "—",
            amount: Number(payment.amount ?? 0),
            status: payment.paymentStatus || "Successful",
          }))
        );
        setLoadError("");
      })
      .catch((error) => {
        if (active) {
          setLoadError(
            error.response?.data?.message ||
              error.message ||
              "Could not load successful payments."
          );
        }
      });

    return () => {
      active = false;
    };
  }, [startDate, endDate]);

  const summaryData = [
    {
      title: "Total Successful Payments",
      value: summary ? formatNumber(summary.totalSuccessfulPayments) : "—",
      change: summary ? formatChange(summary.successfulPaymentsGrowth) : "—",
      icon: <CheckCircleIcon />,
      color: "#55cda8",
    },
    {
      title: "Total Amount Received",
      value: summary ? `₹ ${formatNumber(summary.totalAmountReceived)}` : "—",
      change: summary ? formatChange(summary.totalAmountGrowth) : "—",
      icon: <CurrencyRupeeIcon />,
      color: "#3994d5",
    },
    {
      title: "Average Payment Amount",
      value: summary ? `₹ ${formatNumber(summary.averagePaymentAmount)}` : "—",
      change: summary ? formatChange(summary.averagePaymentGrowth) : "—",
      icon: <AccountBalanceWalletIcon />,
      color: "#bd8bd5",
    },
    {
      title: "Success Rate",
      value: summary ? `${formatNumber(summary.successRate)}%` : "—",
      change: summary ? formatChange(summary.successRateGrowth) : "—",
      icon: <PercentIcon />,
      color: "#55cda8",
    },
  ];

  const paymentMethodTotal = paymentMethodData.reduce(
    (total, method) => total + method.count,
    0
  );

  // Date formatting
  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Search and date filtering
  const filteredPayments = paymentRows.filter((item) => {
    const itemDate = item.date.substring(0, 10);

    const matchesDate =
      itemDate >= startDate && itemDate <= endDate;

    const searchValue = search.toLowerCase();

    const matchesSearch =
      item.transactionId.toLowerCase().includes(searchValue) ||
      item.orderId.toLowerCase().includes(searchValue) ||
      item.name.toLowerCase().includes(searchValue) ||
      item.method.toLowerCase().includes(searchValue);

    return matchesDate && matchesSearch;
  });

  // Pagination
  const totalPages = Math.ceil(
    filteredPayments.length / rowsPerPage
  );

  const displayedPayments = filteredPayments.slice(
    page * rowsPerPage,
    (page + 1) * rowsPerPage
  );

  // Export CSV
  const handleExport = async () => {
    try {
      const file = await exportSuccessfulPayments({
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        sortBy: "paymentDate",
        sortDirection: "DESC",
      });
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = "successful-payments.csv";
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setLoadError(
        error.response?.data?.message ||
          error.message ||
          "Could not export successful payments."
      );
    }
  };

  const handleDateChange = (type, value) => {
    if (type === "start") {
      setStartDate(value);
    } else {
      setEndDate(value);
    }

    setPage(0);
  };

  return (
    <Box className="successful-payment-page">

      <PaymentTopbar />

      {/* Main Content */}
      <Box className="successful-payment-content">

        {/* Page Heading and Date Filter */}
        <Box className="payment-heading-row">

          <Box>
            <Typography variant="h4" className="payment-title">
              Successful Payments
            </Typography>

            <Typography className="payment-subtitle">
              Verified and completed payment records.
            </Typography>
          </Box>

          <Box className="date-filter">

            <TextField
              type="date"
              size="small"
              value={startDate}
              onChange={(e) =>
                handleDateChange("start", e.target.value)
              }
              className="date-input"
            />

            <Typography>-</Typography>

            <TextField
              type="date"
              size="small"
              value={endDate}
              onChange={(e) =>
                handleDateChange("end", e.target.value)
              }
              className="date-input"
            />

          </Box>

        </Box>

        {loadError && <Alert severity="error">{loadError}</Alert>}

        {/* Summary Cards */}
        <Grid container spacing={2} className="payment-summary-grid">

          {summaryData.map((item, index) => (

            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>

              <Card className="payment-summary-card">

                <CardContent>

                  <Box
                    className="payment-summary-icon"
                    sx={{ backgroundColor: item.color }}
                  >
                    {item.icon}
                  </Box>

                  <Typography className="payment-summary-label">
                    {item.title}
                  </Typography>

                  <Typography className="payment-summary-value">
                    {item.value}
                  </Typography>

                  <Box className="payment-summary-change">

                    <Typography className="change-arrow">
                      ↑
                    </Typography>

                    <Typography className="change-value">
                      {item.change}
                    </Typography>

                    <Typography className="change-description">
                      vs. previous month
                    </Typography>

                  </Box>

                </CardContent>

              </Card>

            </Grid>

          ))}

        </Grid>

        {/* Charts */}
        <Grid container spacing={2} className="payment-chart-grid">

          {/* Area Chart */}
          <Grid size={{ xs: 12, md: 6 }}>

            <Card className="payment-chart-card">

              <CardContent>

                <Typography className="payment-chart-title">
                  Successful Payments Trend from {formatChartDate(startDate)} to{" "}
                  {formatChartDate(endDate)}
                </Typography>

                <Box className="payment-area-chart">

                  <ResponsiveContainer width="100%" height="100%">

                    <AreaChart
                      data={trendData}
                      margin={{
                        top: 10,
                        right: 8,
                        left: -20,
                        bottom: 0,
                      }}
                    >

                      <defs>
                        <linearGradient
                          id="paymentGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#24a578"
                            stopOpacity={0.3}
                          />

                          <stop
                            offset="100%"
                            stopColor="#24a578"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>

                      <CartesianGrid
                        vertical={false}
                        stroke="#eeeeee"
                        strokeDasharray="3 3"
                      />

                      <XAxis
                        dataKey="date"
                        hide
                      />

                      <YAxis hide />

                      <Tooltip
                        formatter={(value) => [
                          value,
                          "Payments",
                        ]}
                      />

                      <Area
                        type="monotone"
                        dataKey="payments"
                        stroke="#21a477"
                        strokeWidth={3}
                        fill="url(#paymentGradient)"
                        dot={false}
                        activeDot={{ r: 5 }}
                      />

                    </AreaChart>

                  </ResponsiveContainer>

                </Box>

              </CardContent>

            </Card>

          </Grid>

          {/* Payment Methods Pie Chart */}
          <Grid size={{ xs: 12, md: 6 }}>

            <Card className="payment-chart-card">

              <CardContent>

                <Typography className="payment-chart-title pie-title">
                  Payment Methods
                </Typography>

                <Box className="payment-pie-wrapper">

                  <ResponsiveContainer width="100%" height="100%">

                    <PieChart>

                      <Pie
                        data={paymentMethodData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={68}
                        paddingAngle={2}
                        label={({ value }) => `${value}%`}
                        labelLine={false}
                      >

                        {paymentMethodData.map((entry, index) => (

                          <Cell
                            key={`payment-${index}`}
                            fill={pieColors[index % pieColors.length]}
                            stroke="#ffffff"
                            strokeWidth={1}
                          />

                        ))}

                      </Pie>

                      <Tooltip
                        formatter={(value, name) => [
                          `${value}%`,
                          name,
                        ]}
                      />

                    </PieChart>

                  </ResponsiveContainer>

                  {/* Center Value */}
                  <Box className="pie-center-value">

                    <Typography>
                      {formatNumber(paymentMethodTotal)}
                    </Typography>

                    <Typography>
                      Total
                    </Typography>

                  </Box>

                </Box>

              </CardContent>

            </Card>

          </Grid>

        </Grid>

        {/* Recent Successful Payments Table */}
        <Card className="recent-payment-card">

          <Box className="recent-payment-toolbar">

            <Typography className="recent-payment-title">
              Recent Successful Payments
            </Typography>

            <Button
              variant="contained"
              startIcon={<DownloadIcon />}
              onClick={handleExport}
              className="payment-export-button"
            >
              Export
            </Button>

          </Box>

          {/* Search */}
          <Box className="payment-table-search">

            <TextField
              size="small"
              placeholder="Search transaction, order, name or method"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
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

          <TableContainer>

            <Table className="successful-payment-table">

              <TableHead>

                <TableRow>

                  <TableCell>Date & Time</TableCell>
                  <TableCell>Transaction ID</TableCell>
                  <TableCell>Order ID</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Payment Method</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Status</TableCell>

                </TableRow>

              </TableHead>

              <TableBody>

                {displayedPayments.length > 0 ? (

                  displayedPayments.map((item) => (

                    <TableRow key={item.transactionId}>

                      <TableCell>
                        {formatDate(item.date)}
                      </TableCell>

                      <TableCell>
                        {item.transactionId}
                      </TableCell>

                      <TableCell>
                        {item.orderId}
                      </TableCell>

                      <TableCell>
                        {item.name}
                      </TableCell>

                      <TableCell>
                        {item.method}
                      </TableCell>

                      <TableCell>
                        ₹ {item.amount.toLocaleString("en-IN")}
                      </TableCell>

                      <TableCell>

                        <Chip
                          label="✓ Successful"
                          size="small"
                          className="successful-status-chip"
                        />

                      </TableCell>

                    </TableRow>

                  ))

                ) : (

                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      No successful payments found.
                    </TableCell>
                  </TableRow>

                )}

              </TableBody>

            </Table>

          </TableContainer>

          {/* Pagination */}
          <Box className="payment-pagination">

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
              {filteredPayments.length} payments
            </Typography>

            <Box className="payment-pagination-buttons">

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
                    page === number ? "payment-active-page" : ""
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

        </Card>

      </Box>

    </Box>
  );
}

export default SuccessfulPayments;
