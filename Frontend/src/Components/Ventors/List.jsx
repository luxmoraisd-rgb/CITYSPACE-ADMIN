import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";

import {
  Avatar,
  Container,
  TablePagination,
  TextField,
} from "@mui/material";

import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";

import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import Grid from "@mui/material/Grid";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";

import { getAllVendors } from "../../Api/VendorList";

function VendorList() {
  const navigate = useNavigate();

  const [user, setUser] = useState([]);
  const [error, setError] = useState("");

  // Search state
  const [search, setSearch] = useState("");

  // Status state
  const [status, setStatus] = useState("All");

  // Category state
  const [category, setCategory] = useState("All");

  // City state
  const [city, setCity] = useState("All");

  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Pagination handlers
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Dashboard card click
  const handleCardClick = (selectedStatus) => {
    setStatus(selectedStatus);
    setPage(0);
  };

  // Category dropdown data
  const categories = [
    ...new Set(user.map((vendor) => vendor.category).filter(Boolean)),
  ].sort((first, second) => first.localeCompare(second));

  // City dropdown data
  const cities = [
    ...new Set(user.map((vendor) => vendor.city).filter(Boolean)),
  ].sort((first, second) => first.localeCompare(second));

  // Get all vendors from backend API
  useEffect(() => {
    const loadVendors = async () => {
      try {
        setError("");

        const response = await getAllVendors();
        const data = response.data;

        const vendors = Array.isArray(data)
          ? data
          : Array.isArray(data.vendors)
            ? data.vendors
            : Array.isArray(data.data)
              ? data.data
              : [];

        setUser(vendors);
      } catch (apiError) {
        console.error("Error loading vendors:", apiError);

        setError(
          apiError.response?.data?.message ||
            apiError.message ||
            "Failed to load vendors"
        );
      }
    };

    loadVendors();
  }, []);

  // Search and filter logic
  const filteredUsers = user.filter((vendor) => {
    const searchTerm = search.trim().toLowerCase();

    const matchesSearch = [
      vendor.name,
      vendor.vendorId,
      vendor.contactPerson,
      vendor.email,
      vendor.phone,
    ].some((value) =>
      value?.toLowerCase().includes(searchTerm)
    );

    // Status filtering
    const matchesStatus =
      status === "All" ||
      vendor.status?.trim().toLowerCase() === status.toLowerCase();

    // Category filtering
    const matchesCategory =
      category === "All" || vendor.category === category;

    // City filtering
    const matchesCity =
      city === "All" || vendor.city === city;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesCategory &&
      matchesCity
    );
  });

  // Pagination data
  const visibleUsers = filteredUsers.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  // Dashboard counts
  const totalvendors = user.length;

  const Activevendors = user.filter(
    (item) => item.status?.trim().toLowerCase() === "active"
  ).length;

  const pendingApprovals = user.filter(
    (item) => item.status?.trim().toLowerCase() === "pending"
  ).length;

  const blockedvendors = user.filter(
    (item) => item.status?.trim().toLowerCase() === "blocked"
  ).length;

  return (
    <>
      <h1
        style={{
          color: "black",
          fontSize: "28px",
          fontWeight: "bold",
          letterSpacing: "1px",
          textShadow: "2px 2px 4px rgba(0, 0, 0, 0.2)",
        }}
      >
        Vendor List
      </h1>

      {/* Dashboard Cards */}
      <Box sx={{ flexGrow: 1 }}>
        <Grid container spacing={2}>

          {/* Total Vendors Card */}

          {/* <Container> */}
          <Grid size={3}>
            <Card
              onClick={() => handleCardClick("All")}
              sx={{
                minWidth: 275,
                backgroundColor: "#e6e3e3",
                cursor: "pointer",
                outline: status === "All" ? "2px solid blue" : "none",
                "&:hover": {
                  boxShadow: 4,
                },
              }}
            >
              <CardContent>
                <Typography
                  gutterBottom
                  sx={{ color: "text.secondary", fontSize: 14 }}
                >
                  <h1>{totalvendors} Total Vendors</h1>
                </Typography>

                <Typography sx={{ color: "text.secondary", mb: 1.5 }}>
                  Across all Categories
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Active Vendors Card */}
          <Grid size={3}>
            <Card
              onClick={() => handleCardClick("Active")}
              sx={{
                minWidth: 275,
                backgroundColor: "#e6e3e3",
                cursor: "pointer",
                outline: status === "Active" ? "2px solid green" : "none",
                "&:hover": {
                  boxShadow: 4,
                },
              }}
            >
              <CardContent>
                <Typography
                  gutterBottom
                  sx={{ color: "text.secondary", fontSize: 14 }}
                >
                  <h1>{Activevendors} Active Vendors</h1>
                </Typography>

                <Typography sx={{ color: "text.secondary", mb: 1.5 }}>
                  Accepting Bookings
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Pending Approvals Card */}
          <Grid size={3}>
            <Card
              onClick={() => handleCardClick("Pending")}
              sx={{
                minWidth: 275,
                backgroundColor: "#e6e3e3",
                cursor: "pointer",
                outline: status === "Pending" ? "2px solid orange" : "none",
                "&:hover": {
                  boxShadow: 4,
                },
              }}
            >
              <CardContent>
                <Typography
                  gutterBottom
                  sx={{ color: "text.secondary", fontSize: 14 }}
                >
                  <h1>{pendingApprovals} Pending Approvals</h1>
                </Typography>

                <Typography sx={{ color: "text.secondary", mb: 1.5 }}>
                  Awaiting Review
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Blocked Vendors Card */}
          <Grid size={3}>
            <Card
              onClick={() => handleCardClick("Blocked")}
              sx={{
                minWidth: 275,
                backgroundColor: "#e6e3e3",
                cursor: "pointer",
                borderColor: "black",
                borderWidth: "2px",
                outline: status === "Blocked" ? "2px solid red" : "none",
                "&:hover": {
                  boxShadow: 4,
                },
              }}
            >
              <CardContent>
                <Typography
                  gutterBottom
                  sx={{ color: "text.secondary", fontSize: 14 }}
                >
                  <h1>{blockedvendors} Blocked Vendors</h1>
                </Typography>

                <Typography sx={{ color: "text.secondary", mb: 1.5 }}>
                  Restricted Access
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* </Container> */}

        </Grid>
      </Box>

      {/* Search and Filters */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 1,
          p: 1.5,
          mb: 1,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 1,
          backgroundColor: "background.paper",
        }}
      >
        {/* Search */}
        <TextField
          size="small"
          placeholder="Search by name, ID"
          value={search}
          sx={{ flex: "1 1 280px" }}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(0);
          }}
        />

        {/* Status Filter */}
        <FormControl
          size="small"
          sx={{ flex: "0 1 140px", minWidth: 120 }}
        >
          <Select
            id="status-filter"
            name="status"
            value={status}
            displayEmpty
            inputProps={{ "aria-label": "Filter by status" }}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(0);
            }}
          >
            <MenuItem value="All">All status</MenuItem>
            <MenuItem value="Active">Active</MenuItem>
            <MenuItem value="Pending">Pending</MenuItem>
            <MenuItem value="Blocked">Blocked</MenuItem>
          </Select>
        </FormControl>

        {/* Category Filter */}
        <FormControl
          size="small"
          sx={{ flex: "0 1 150px", minWidth: 130 }}
        >
          <Select
            id="category-filter"
            name="category"
            value={category}
            displayEmpty
            inputProps={{ "aria-label": "Filter by category" }}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(0);
            }}
          >
            <MenuItem value="All">All categories</MenuItem>

            {categories.map((vendorCategory) => (
              <MenuItem
                key={vendorCategory}
                value={vendorCategory}
              >
                {vendorCategory}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* City Filter */}
        <FormControl
          size="small"
          sx={{ flex: "0 1 130px", minWidth: 120 }}
        >
          <Select
            id="city-filter"
            name="city"
            value={city}
            displayEmpty
            inputProps={{ "aria-label": "Filter by city" }}
            onChange={(event) => {
              setCity(event.target.value);
              setPage(0);
            }}
          >
            <MenuItem value="All">All cities</MenuItem>

            {cities.map((vendorCity) => (
              <MenuItem key={vendorCity} value={vendorCity}>
                {vendorCity}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Vendor Table */}
      <Card
        sx={{
          minWidth: 275,
          backgroundColor: "lightgreen",
        }}
      >
        <CardContent>
          <TableContainer component={Paper}>
            <Table sx={{ minWidth: 650 }} aria-label="simple table">

              <TableHead>
                <TableRow>
                  <TableCell align="center">
                    VendorAccount
                  </TableCell>

                  <TableCell align="center">
                    ContactDetails
                  </TableCell>

                  <TableCell align="center">
                    Category
                  </TableCell>

                  <TableCell align="center">
                    City
                  </TableCell>

                  <TableCell align="center">
                    Status
                  </TableCell>

                  <TableCell align="center">
                    Joining Date
                  </TableCell>

                  <TableCell align="center">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {visibleUsers.map((row) => (
                  <TableRow
                    key={row.vendorId}
                    sx={{
                      "&:last-child td, &:last-child th": {
                        border: 0,
                      },
                      cursor: "pointer",
                    }}
                    onClick={() => {
                      navigate("/admin/vendor-details", {
                        state: { vendor: row },
                      });
                    }}
                  >
                    {/* Vendor Account */}
                    <TableCell>
                      <Stack
                        direction="row"
                        spacing={2}
                        alignItems="center"
                      >
                        <Avatar
                          variant="rounded"
                          sx={{
                            width: 32,
                            height: 32,
                            color: "black",
                          }}
                        >
                          {row.name
                            ?.trim()
                            .split(/\s+/)
                            .map((word) => word[0])
                            .join("")
                            .slice(0, 2)}
                        </Avatar>

                        <Box>
                          <Typography>{row.name}</Typography>
                          <Typography>{row.vendorId}</Typography>
                        </Box>
                      </Stack>
                    </TableCell>

                    {/* Contact Details */}
                    <TableCell align="center">
                      {row.contactPerson}
                    </TableCell>

                    {/* Category */}
                    <TableCell align="center">
                      {row.category}
                    </TableCell>

                    {/* City */}
                    <TableCell align="center">
                      {row.city}
                    </TableCell>

                    {/* Vendor Status */}
                    <TableCell align="center">
                      <Chip
                        label={row.status}
                        size="small"
                        sx={{
                          backgroundColor:
                            row.status === "Active"
                              ? "green"
                              : row.status === "Pending"
                                ? "orange"
                                : row.status === "Blocked"
                                  ? "red"
                                  : "gray",
                          color: "white",
                        }}
                      />
                    </TableCell>

                    {/* Joining Date */}
                    <TableCell align="center">
                      {row.joinedDate}
                    </TableCell>

                    {/* Actions */}
                    <TableCell align="center">
                      {row.initials}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* API Error */}
            {error && <p role="alert">{error}</p>}
          </TableContainer>

          {/* Pagination */}
          <TablePagination
            rowsPerPageOptions={[10, 20, 50]}
            component="div"
            count={filteredUsers.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </CardContent>
      </Card>
    </>
  );
}

export default VendorList;