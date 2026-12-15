
import { useEffect, useState } from "react";

import {
  Alert,
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  MenuItem,
  Chip,
  IconButton,
  InputAdornment,
  Button,
} from "@mui/material";

import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import SearchIcon from "@mui/icons-material/Search";
import PaymentTopbar from "./PaymentTopbar";
import {
  getTransactionSummary,
  getTransactionTrends,
  getTransactions,
  getSuccessfulPaymentMethods,
} from "../../Api/paymentApi";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import "./Transactions.css";

const pieColors = [
  "#075b50",
  "#2864e8",
  "#f0a000",
  "#aab3bd",
];

const formatNumber = (value) =>
  Number(value ?? 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });

const formatChange = (value, suffix = "%") => {
  const numericValue = Number(value ?? 0);
  return `${numericValue > 0 ? "+" : ""}${formatNumber(numericValue)}${suffix}`;
};

const formatTransactionDate = (value) => {
  const date = new Date(value);
  return {
    date: date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    time: date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }),
  };
};

function Transactions({ initialStatusFilter = "All" }) {
  const [transactionData, setTransactionData] = useState([]);
  const [volumeData, setVolumeData] = useState([]);
  const [gatewayData, setGatewayData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [summaryError, setSummaryError] = useState("");
  const [transactionsError, setTransactionsError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [dateTimeFilter, setDateTimeFilter] = useState("All");
  const [page, setPage] = useState(0);

  const rowsPerPage = 4;

  useEffect(() => {
    let active = true;

    Promise.all([
      getTransactionSummary(),
      getTransactionTrends(),
      getSuccessfulPaymentMethods(),
    ])
      .then(([summaryResponse, trendResponse, paymentMethods]) => {
        if (!active) return;

        setSummary(summaryResponse);
        setVolumeData(
          trendResponse.map((trend) => ({
            day: new Date(trend.transactionDate).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
            }),
            amount: Number(trend.successfulVolume ?? 0) / 100000,
          }))
        );
        setGatewayData(
          paymentMethods.map((method) => ({
            name: method.paymentType || "Other",
            value: Number(method.percentage ?? 0),
          }))
        );
      })
      .catch((error) => {
        if (active) {
          setSummaryError(
            error.response?.data?.message ||
              error.message ||
              "Could not load transaction summary."
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const params = {
      page: 0,
      size: 100,
      search: search.trim() || undefined,
      paymentStatus:
        statusFilter === "All" ? undefined : statusFilter.toUpperCase(),
    };

    getTransactions(params)
      .then((response) => {
        if (!active) return;

        const rows = response.transactions.map((transaction) => {
          const dateTime = formatTransactionDate(transaction.paymentDate);
          const paymentStatus = transaction.paymentStatus?.toUpperCase();
          const status =
            paymentStatus === "SUCCESS"
              ? "Success"
              : paymentStatus === "FAILED"
                ? "Failed"
                : paymentStatus === "PENDING"
                  ? "Pending"
                  : paymentStatus === "CANCELLED"
                    ? "Cancelled"
                    : "Unknown";

          return {
            id: transaction.transactionId || transaction.paymentId || "—",
            customer: transaction.customerName || "—",
            email: transaction.customerEmail || "—",
            gateway: transaction.paymentGateway || "—",
            method: transaction.paymentType || "—",
            amount: Number(transaction.amount ?? 0),
            status,
            ...dateTime,
          };
        });

        setTransactionData(rows);
        setTransactionsError("");
      })
      .catch((error) => {
        if (active) {
          setTransactionsError(
            error.response?.data?.message ||
              error.message ||
              "Could not load transactions."
          );
        }
      });

    return () => {
      active = false;
    };
  }, [search, statusFilter]);

  const summaryData = [
    {
      title: "Total volume",
      value: summary ? `₹ ${formatNumber(summary.currentVolume)}` : "—",
      change: summary ? formatChange(summary.transactionVolumeChange) : "—",
      icon: <CurrencyRupeeIcon />,
      positive: Number(summary?.transactionVolumeChange ?? 0) >= 0,
      description: "vs previous 30 days",
    },
    {
      title: "Transactions",
      value: summary ? formatNumber(summary.currentTransactions) : "—",
      change: summary ? formatChange(summary.paymentAttemptsChange) : "—",
      icon: <SwapHorizIcon />,
      positive: Number(summary?.paymentAttemptsChange ?? 0) >= 0,
      description: "vs previous 30 days",
    },
    {
      title: "Success rate",
      value: summary ? `${formatNumber(summary.currentSuccessRate)}%` : "—",
      change: summary ? formatChange(summary.successRateChange, " pts") : "—",
      icon: <CheckCircleOutlinedIcon />,
      positive: Number(summary?.successRateChange ?? 0) >= 0,
      description: "vs previous 30 days",
    },
    {
      title: "Average ticket",
      value: summary ? `₹ ${formatNumber(summary.currentAverageTicket)}` : "—",
      change: summary ? formatChange(summary.averageTicketChange) : "—",
      icon: <ConfirmationNumberOutlinedIcon />,
      positive: Number(summary?.averageTicketChange ?? 0) >= 0,
      description: "vs previous 30 days",
    },
  ];

  // Search and filter functionality
  const filteredTransactions = transactionData.filter((item) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      item.id.toLowerCase().includes(searchValue) ||
      item.customer.toLowerCase().includes(searchValue) ||
      item.gateway.toLowerCase().includes(searchValue);

    const matchesStatus =
      statusFilter === "All" || item.status === statusFilter;

    const matchesDateTime =
      dateTimeFilter === "All" ||
      `${item.date} ${item.time}` === dateTimeFilter;

    return matchesSearch && matchesStatus && matchesDateTime;
  });

  const totalPages = Math.ceil(
    filteredTransactions.length / rowsPerPage
  );

  const paginatedTransactions = filteredTransactions.slice(
    page * rowsPerPage,
    (page + 1) * rowsPerPage
  );

  const handleSearch = (value) => {
    setSearch(value);
    setPage(0);
  };

  const handleStatusChange = (event) => {
    setStatusFilter(event.target.value);
    setPage(0);
  };

  const handleDateTimeChange = (event) => {
    setDateTimeFilter(event.target.value);
    setPage(0);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Success":
        return "success";
      case "Pending":
        return "warning";
      case "Failed":
      case "Cancelled":
        return "error";
      default:
        return "default";
    }
  };

  return (
    <Box className="transaction-page">

      <PaymentTopbar />

      {/* Main Content */}
      <Box className="transaction-content">

        {/* Page Heading */}
        <Box className="page-heading">
          <Typography variant="h4">
            {initialStatusFilter === "Pending"
              ? "Pending Payments"
              : initialStatusFilter === "Cancelled"
                ? "Cancelled Payments"
                : "Transactions"}
          </Typography>

          <Typography variant="body2">
            Complete log of all payment gateway transactions.
          </Typography>
        </Box>

        {summaryError && <Alert severity="error">{summaryError}</Alert>}
        {transactionsError && (
          <Alert severity="error">{transactionsError}</Alert>
        )}

        {/* Summary Cards */}
        <Grid container spacing={2} className="summary-grid">

          {summaryData.map((item, index) => (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>

              <Card className="summary-card">
                <CardContent>

                  <Box className="summary-top">
                    <Typography>
                      {item.title}
                    </Typography>

                    <Box className="summary-icon">
                      {item.icon}
                    </Box>
                  </Box>

                  <Typography className="summary-value">
                    {item.value}
                  </Typography>

                  <Box className="summary-bottom">
                    <Chip
                      label={item.change}
                      size="small"
                      className={
                        item.positive
                          ? "positive-chip"
                          : "negative-chip"
                      }
                    />

                    <Typography variant="caption">
                      {item.description}
                    </Typography>
                  </Box>

                </CardContent>
              </Card>

            </Grid>
          ))}

        </Grid>

        {/* Charts Section */}
        <Grid container spacing={2} className="charts-grid">

          {/* Line Chart */}
          <Grid size={{ xs: 12, md: 6 }}>

            <Card className="chart-card">
              <CardContent>

                <Box className="chart-heading">
                  <Typography>
                    Daily successful payment volume
                  </Typography>

                  <Typography>
                    Successful payments, last 14 days
                  </Typography>
                </Box>

                <Box className="line-chart-container">

                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={volumeData}
                      margin={{
                        top: 15,
                        right: 5,
                        left: -25,
                        bottom: 0,
                      }}
                    >
                      <CartesianGrid
                        vertical={false}
                        stroke="#eeeeee"
                        strokeDasharray="3 3"
                      />

                      <XAxis
                        dataKey="day"
                        hide
                      />

                      <YAxis
                        hide
                        domain={[0, "dataMax"]}
                      />

                      <Tooltip
                        formatter={(value) => [
                          `₹ ${formatNumber(value)} lakh`,
                          "Volume",
                        ]}
                      />

                      <Line
                        type="monotone"
                        dataKey="amount"
                        stroke="#075b50"
                        strokeWidth={2.5}
                        dot={false}
                        activeDot={{ r: 5 }}
                      />

                    </LineChart>
                  </ResponsiveContainer>

                </Box>

              </CardContent>
            </Card>

          </Grid>

          {/* Pie Chart */}
          <Grid size={{ xs: 12, md: 6 }}>

            <Card className="chart-card">
              <CardContent>

                <Typography className="pie-heading">
                  Successful payments by method · last 30 days
                </Typography>

                <Box className="pie-chart-container">

                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>

                      <Pie
                        data={gatewayData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius="85%"
                        label={({ value }) => `${value}%`}
                        labelLine={false}
                      >
                        {gatewayData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={pieColors[index % pieColors.length]}
                            stroke="#ffffff"
                            strokeWidth={1}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        formatter={(value) => `${value}%`}
                      />

                    </PieChart>
                  </ResponsiveContainer>

                </Box>

              </CardContent>
            </Card>

          </Grid>

        </Grid>

        {/* Transaction Table */}
        <Card className="transaction-table-card">

          <Box className="table-toolbar">

            <Typography className="table-title">
              Transaction log
            </Typography>

            <Box className="table-filters">

              <TextField
                size="small"
                placeholder="Search ID, customer or gateway"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                className="transaction-search"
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

              <TextField
                select
                size="small"
                label="Status"
                value={statusFilter}
                onChange={handleStatusChange}
                className="filter-select"
              >
                <MenuItem value="All">All</MenuItem>
                <MenuItem value="Success">Success</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
                <MenuItem value="Failed">Failed</MenuItem>
              </TextField>

              <TextField
                select
                size="small"
                label="Date & Time"
                value={dateTimeFilter}
                onChange={handleDateTimeChange}
                className="filter-select date-time-select"
              >
                <MenuItem value="All">All</MenuItem>
                {Array.from(
                  new Set(
                    transactionData.map(
                      (item) => `${item.date} ${item.time}`
                    )
                  )
                ).map((dateTime) => (
                  <MenuItem key={dateTime} value={dateTime}>
                    {dateTime}
                  </MenuItem>
                ))}
              </TextField>

            </Box>

          </Box>

          {/* Table */}
          <TableContainer component={Paper} elevation={0}>

            <Table>

              <TableHead>
                <TableRow>
                  <TableCell>TRANSACTION ID</TableCell>
                  <TableCell>CUSTOMER</TableCell>
                  <TableCell>GATEWAY</TableCell>
                  <TableCell>METHOD</TableCell>
                  <TableCell>AMOUNT</TableCell>
                  <TableCell>STATUS</TableCell>
                  <TableCell>DATE & TIME</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>

                {paginatedTransactions.length > 0 ? (
                  paginatedTransactions.map((item) => (

                    <TableRow key={item.id}>

                      <TableCell>
                        {item.id}
                      </TableCell>

                      <TableCell>
                        <Typography className="customer-name">
                          {item.customer}
                        </Typography>

                        <Typography className="customer-email">
                          {item.email}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        {item.gateway}
                      </TableCell>

                      <TableCell>
                        {item.method}
                      </TableCell>

                      <TableCell>
                        ₹{item.amount}
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={item.status}
                          size="small"
                          color={getStatusColor(item.status)}
                          className={`status-chip ${item.status.toLowerCase()}`}
                        />
                      </TableCell>

                      <TableCell>
                        <Typography className="transaction-date">
                          {item.date}
                        </Typography>
                        <Typography className="transaction-time">
                          {item.time}
                        </Typography>
                      </TableCell>

                    </TableRow>

                  ))
                ) : (

                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      No transactions found
                    </TableCell>
                  </TableRow>

                )}

              </TableBody>

            </Table>

          </TableContainer>

          {/* Pagination */}
          <Box className="table-pagination">

            <Typography>
              Showing{" "}
              {filteredTransactions.length === 0
                ? 0
                : page * rowsPerPage + 1}
              {" - "}
              {Math.min(
                (page + 1) * rowsPerPage,
                filteredTransactions.length
              )}
              {" of "}
              {filteredTransactions.length} transactions
            </Typography>

            <Box className="pagination-buttons">

              <Button
                variant="outlined"
                disabled={page === 0}
                onClick={() => setPage(0)}
              >
                1
              </Button>

              {Array.from(
                { length: totalPages },
                (_, index) => index
              ).slice(1, 5).map((number) => (

                <Button
                  key={number}
                  variant="outlined"
                  className={
                    page === number ? "active-page" : ""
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

export default Transactions;
