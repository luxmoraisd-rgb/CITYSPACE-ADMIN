import { Navigate, useLocation } from "react-router-dom";
import FailedPayments from "./failedpayment.jsx";
import SuccessfulPayments from "./Successfull.jsx";
import Transactions from "./Transaction.jsx";

const paymentManagementPath = "/admin/dashboard/payment-management";

function PaymentManagement() {
  const { pathname } = useLocation();
  const page = pathname.split("/").filter(Boolean).pop();

  if (page === "payment-management") {
    return <Navigate to={`${paymentManagementPath}/transactions`} replace />;
  }

  switch (page) {
    case "successful-payments":
      return <SuccessfulPayments />;
    case "pending-payments":
      return <Transactions key={page} initialStatusFilter="Pending" />;
    case "cancelled-payments":
      return <Transactions key={page} initialStatusFilter="Cancelled" />;
    case "failed-payments":
      return <FailedPayments />;
    case "transactions":
    default:
      return <Transactions key="transactions" />;
  }
}

export default PaymentManagement;
