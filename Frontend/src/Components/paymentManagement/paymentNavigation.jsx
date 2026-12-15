import { Tab, Tabs } from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import "./PaymentNavigation.css";

const paymentRoutes = [
  { label: "Transactions", path: "/dashboard/payment-management/transactions" },
  { label: "Successful Payments", path: "/dashboard/payment-management/successful-payments" },
  { label: "Failed Payments", path: "/dashboard/payment-management/failed-payments" },
];

function PaymentNavigation() {
  const { pathname } = useLocation();

  return (
    <Tabs
      value={pathname}
      className="payment-navigation"
      variant="scrollable"
      scrollButtons="auto"
      aria-label="Payment pages"
    >
      {paymentRoutes.map(({ label, path }) => (
        <Tab
          key={path}
          component={Link}
          to={path}
          value={path}
          label={label}
        />
      ))}
    </Tabs>
  );
}

export default PaymentNavigation;
