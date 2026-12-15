import {
  Box,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import SearchIcon from "@mui/icons-material/Search";
import PaymentNavigation from "./PaymentNavigation";
import "./PaymentTopbar.css";

function PaymentTopbar() {
  return (
    <Box component="header" className="payment-management-topbar">
      <Box className="payment-management-location">
        <LocationOnOutlinedIcon aria-hidden="true" />
        <Typography>Tamilnadu</Typography>
      </Box>

      <PaymentNavigation />

      <Box className="payment-management-actions">
        <IconButton aria-label="Notifications" size="small">
          <NotificationsNoneIcon />
        </IconButton>
        <TextField
          size="small"
          placeholder="Search experiences"
          className="payment-management-search"
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
        />
      </Box>
    </Box>
  );
}

export default PaymentTopbar;
