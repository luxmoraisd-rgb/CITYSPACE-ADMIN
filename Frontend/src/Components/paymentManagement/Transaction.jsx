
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
  Chip,
  IconButton,
  Button,
} from "@mui/material";

import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import {
  getTransactionSummary,
  getTransactions,
} from "../../Api/paymentApi";

import "./Transactions.css";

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
  const [summary, setSummary] = useState(null);
  const [summaryError, setSummaryError] = useState("");
  const [transactionsError, setTransactionsError] = useState("");
  const [page, setPage] = useState(0);

  const rowsPerPage = 4;

  useEffect(() => {
    let active = true;

    getTransactionSummary()
      .then((summaryResponse) => {
        if (!active) return;
        setSummary(summaryResponse);
        setSummaryError("");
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
      paymentStatus:
        initialStatusFilter === "All"
          ? undefined
          : initialStatusFilter.toUpperCase(),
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
  }, [initialStatusFilter]);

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

  const totalPages = Math.ceil(
    transactionData.length / rowsPerPage
  );

  const paginatedTransactions = transactionData.slice(
    page * rowsPerPage,
    (page + 1) * rowsPerPage
  );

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

      {/* Main Content */}
      <Box className="transaction-content">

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

        {/* Transaction Table */}
        <Card className="transaction-table-card">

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
              {transactionData.length === 0
                ? 0
                : page * rowsPerPage + 1}
              {" - "}
              {Math.min(
                (page + 1) * rowsPerPage,
                transactionData.length
              )}
              {" of "}
              {transactionData.length} transactions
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
