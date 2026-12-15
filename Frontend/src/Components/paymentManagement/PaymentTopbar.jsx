import { Box } from "@mui/material";
import PaymentNavigation from "./PaymentNavigation";
import "./PaymentTopbar.css";

function PaymentTopbar() {
  return (
    <Box component="header" className="payment-management-topbar">
      <PaymentNavigation />
    </Box>
  );
}

export default PaymentTopbar;
