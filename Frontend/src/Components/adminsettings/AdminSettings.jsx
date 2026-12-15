import { Box, Tab, Tabs, Typography } from "@mui/material";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import { Link, Navigate, useLocation } from "react-router-dom";
import NotificationSettings from "../Notificatio/Notifi/Notificationsettings";
import PaymentSettings from "../Notificatio/Notifipay/PaymentSettings";
import "./AdminSettings.css";

const basePath = "/admin/dashboard/admin-settings";
const legacyPath = "/admin/dashboard/notifications";

const settingsPages = [
  {
    label: "Notification Settings",
    path: `${basePath}/notification-settings`,
  },
  { label: "Payment Settings", path: `${basePath}/payment-settings` },
];

function AdminSettings() {
  const { pathname } = useLocation();
  const page = pathname.split("/").filter(Boolean).pop();

  if (pathname === legacyPath || pathname.startsWith(`${legacyPath}/`)) {
    const legacyPage =
      pathname.slice(legacyPath.length).split("/").filter(Boolean)[0] ||
      "notification-settings";
    return <Navigate to={`${basePath}/${legacyPage}`} replace />;
  }

  if (page === "admin-settings") {
    return <Navigate to={`${basePath}/notification-settings`} replace />;
  }

  let content;
  switch (page) {
    case "notification-settings":
      content = <NotificationSettings />;
      break;
    case "payment-settings":
      content = <PaymentSettings />;
      break;
    default:
      return <Navigate to={`${basePath}/notification-settings`} replace />;
  }

  return (
    <Box className="notification-management">
      <Box component="header" className="notification-management-topbar">
        <Box className="notification-management-location">
          <LocationOnOutlinedIcon aria-hidden="true" />
          <Typography>Tamilnadu</Typography>
        </Box>

        <Tabs
          value={pathname}
          className="notification-management-navigation"
          variant="scrollable"
          scrollButtons="auto"
          aria-label="Admin settings pages"
        >
          {settingsPages.map(({ label, path }) => (
            <Tab
              key={path}
              component={Link}
              to={path}
              value={path}
              label={label}
            />
          ))}
        </Tabs>
      </Box>

      <Box className="notification-management-page">{content}</Box>
    </Box>
  );
}

export default AdminSettings;
