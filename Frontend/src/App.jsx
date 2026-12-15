
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

import AdminLogin from "./Components/Auth/LogIn/login.jsx";
import ForgotPassword from "./Components/Auth/ForgotPass/forgotpass.jsx";
import OTPVerification from "./Components/Auth/OTP/otp.jsx";
import Sidebar from "./Components/SideBar/SidebarUI/sidebar.jsx";
import RoleBasedAccess from "./Components/RoleAccess/Rolebasedaccess.jsx";
import ManagementPage from "./Components/SideBar/ManagementPage.jsx";
import VendorList from "./Components/Ventors/List.jsx";
import VendorDetails from "./Components/Ventors/VendorDetails.jsx";
import VendorReport from "./Components/Ventors/Report.jsx";
import ActiveEvents from "./Components/ActiveEvents/ActiveEvents.jsx";
import ActiveOffers from "./Components/ActiveEvents/ActiveOffers.jsx";
import AllBookings from "./Components/all_bookings/all_bookings.jsx";
import PendingBookings from "./Components/pending/pending.jsx";
import ConfirmedBookings from "./Components/confirmed/confirmed.jsx";
import CancelledBookings from "./Components/cancelled_booking/cancelled_booking.jsx";
import Transactions from "./Components/paymentManagement/Transaction.jsx";
import UserManagementLayout from "./Components/usermanagement/UserManagementLayout.jsx";
import ReviewsDashboard from "./Components/Review/ReviewsDashboard.jsx";
import Banner from "./Components/Banner/Banner.jsx";
import Categories from "./Components/Categories/Categories.jsx";

import {
  loginAdmin,
  logoutAdmin,
  requestPasswordReset,
  verifyAdminOtp,
  resendAdminOtp,
} from "./Api/adminApi.js";
import { getAdminAccess } from "./Api/roleAccessApi.js";

import "./App.css";

const SESSION_KEY = "cityspace-admin-session";
const EMAIL_KEY = "cityspace-admin-auth-email";
const OTP_PURPOSE_KEY = "cityspace-admin-otp-purpose";
const ADMIN_ACCESS_KEY = "cityspace-admin-role-access";

// Read existing session
function readSession() {
  try {
    return JSON.parse(
      sessionStorage.getItem(SESSION_KEY) || "null"
    );
  } catch {
    return null;
  }
}

// Authentication layout
function AuthLayout({ children }) {
  return <div className="auth-screen">{children}</div>;
}

// Login page
function LoginPage() {
  const navigate = useNavigate();

  const handleLogin = async (email, password) => {
    const response = await loginAdmin({ email, password });
    const payload = response?.data ?? response;

    if (!payload?.success) {
      throw new Error(payload?.message || "Unable to sign in.");
    }

    sessionStorage.removeItem(ADMIN_ACCESS_KEY);
    sessionStorage.setItem(EMAIL_KEY, email);
    sessionStorage.setItem(OTP_PURPOSE_KEY, "LOGIN");
    navigate("/verify-otp", {
      replace: true,
      state: { email, purpose: "LOGIN" },
    });
  };

  return (
    <AuthLayout>
      <AdminLogin>
        <div className="login-layout">
          <AdminLogin.Branding />

          <AdminLogin.Content
            onForgot={() => navigate("/forgot-password")}
            onLogin={handleLogin}
          />
        </div>
      </AdminLogin>
    </AuthLayout>
  );
}

// Forgot password page
function ForgotPasswordPage() {
  const navigate = useNavigate();

  const handleRequest = async (email) => {
    await requestPasswordReset(email);

    sessionStorage.removeItem(ADMIN_ACCESS_KEY);
    sessionStorage.setItem(EMAIL_KEY, email);
    sessionStorage.setItem(OTP_PURPOSE_KEY, "FORGOT_PASSWORD");
  };

  return (
    <AuthLayout>
      <ForgotPassword>
        <ForgotPassword.Content>
          <ForgotPassword.Form
            onBack={() => navigate("/login")}
            onSubmit={handleRequest}
            onSuccess={(email) =>
              navigate("/verify-otp", {
                state: { email, purpose: "FORGOT_PASSWORD" },
              })
            }
          />
        </ForgotPassword.Content>
      </ForgotPassword>
    </AuthLayout>
  );
}

// OTP verification page
function VerifyOtpPage({ onAuthenticated }) {
  const navigate = useNavigate();
  const location = useLocation();

  const email =
    location.state?.email ||
    sessionStorage.getItem(EMAIL_KEY) ||
    "";
  const purpose =
    location.state?.purpose ||
    sessionStorage.getItem(OTP_PURPOSE_KEY) ||
    "FORGOT_PASSWORD";

  const handleVerify = async (otp, currentEmail) => {
    const response = await verifyAdminOtp(currentEmail, otp, purpose);

    if (
      purpose === "LOGIN" &&
      response?.success &&
      response?.nextStep === "LOGIN_SUCCESS"
    ) {
      const session = {
        email: currentEmail,
        authenticated: true,
      };

      sessionStorage.removeItem(ADMIN_ACCESS_KEY);
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      sessionStorage.removeItem(OTP_PURPOSE_KEY);
      onAuthenticated(session);
      navigate("/dashboard", { replace: true });
    }

    return response;
  };

  return (
    <AuthLayout>
      <OTPVerification>
        <OTPVerification.Content>
          <OTPVerification.Form
            email={email}
            backLabel={
              purpose === "LOGIN" ? "Back to login" : "Back to forgot password"
            }
            onBack={() =>
              navigate(purpose === "LOGIN" ? "/login" : "/forgot-password")
            }
            onVerify={handleVerify}
            onResend={(currentEmail) =>
              resendAdminOtp(currentEmail, purpose)
            }
            onChangeEmail={async (nextEmail) => {
              await requestPasswordReset(nextEmail);

              sessionStorage.setItem(
                EMAIL_KEY,
                nextEmail
              );
              sessionStorage.setItem(OTP_PURPOSE_KEY, purpose);
            }}
          />
        </OTPVerification.Content>
      </OTPVerification>
    </AuthLayout>
  );
}

// Convert navigation labels to URL slugs
const toSlug = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Sidebar navigation items
const navItems = [
  "Dashboard",
  "Role Access",
  "Vendor Onboarding",
  "User Management",
  "Vendor Management",
  "Restaurant / Dining Management",
  "Events Management",
  "Activities Management",
  "Turf / Sports Management",
  "Offers & Coupons",
  "Booking Management",
  "Payment Management",
  "Location Management",
  "Reviews & Ratings",
  "Notifications",
  "Reports & Analytics",
];

// Map dashboard sections to Role Access permission keys
const SECTION_PERMISSION_KEY = {
  Dashboard: null,
  "Role Access": "SECURITY_SETTINGS",
  "User Management": "USER_MANAGEMENT",
  "Vendor Management": "VENDOR_MANAGEMENT",
  "Vendor Onboarding": "VENDOR_MANAGEMENT",
  "Booking Management": "BOOKING_MANAGEMENT",
  "Events Management": "BOOKING_MANAGEMENT",
  "Activities Management": "BOOKING_MANAGEMENT",
  "Payment Management": "PAYMENTS_REFUNDS",
  "Reports & Analytics": "ANALYTICS_REPORTS",
  "Offers & Coupons": "SECURITY_SETTINGS",
  "Reviews & Ratings": "SECURITY_SETTINGS",
  "Restaurant / Dining Management": "VENDOR_MANAGEMENT",
  "Turf / Sports Management": "VENDOR_MANAGEMENT",
  "Location Management": "VENDOR_MANAGEMENT",
  Notifications: "SECURITY_SETTINGS",
};

// Dashboard home
function DashboardHome({ onNavigate, canAccessSection }) {
  const shortcuts = [
    [
      "User Management",
      "Manage user profiles and activity",
      "♙",
    ],
    [
      "Vendor Management",
      "Review vendor accounts and onboarding",
      "▣",
    ],
    [
      "Booking Management",
      "Track bookings and their status",
      "▤",
    ],
    [
      "Payment Management",
      "Review transactions and payouts",
      "₹",
    ],
    [
      "Reports & Analytics",
      "Review platform reports",
      "▥",
    ],
    [
      "Role Access",
      "Manage admin roles and permissions",
      "⛨",
    ],
  ].filter(([title]) => !canAccessSection || canAccessSection(title));

  return (
    <section className="dashboard-home">
      <div className="dashboard-welcome">
        <p>WELCOME BACK</p>

        <h2>CitySpace Admin Dashboard</h2>

        <span>
          Choose a module below or use the sidebar to
          manage your platform.
        </span>
      </div>

      <div className="dashboard-shortcuts">
        {shortcuts.map(([title, description, icon]) => (
          <button
            type="button"
            className="dashboard-shortcut"
            key={title}
            onClick={() => onNavigate(title)}
          >
            <span className="dashboard-shortcut-icon">
              {icon}
            </span>

            <strong>{title}</strong>

            <small>{description}</small>

            <span className="dashboard-shortcut-arrow">
              Open module →
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

// Dashboard section content
function DashboardContent({
  section,
  email,
  onLogout,
  onSelectCategory,
  canAccessSection,
  accessLoaded,
  onAccessChanged,
}) {
  if (accessLoaded && canAccessSection && !canAccessSection(section)) {
    return (
      <section
        style={{
          padding: "28px",
          border: "1px solid #ebe2ce",
          borderRadius: "14px",
          background: "#ffffff",
          maxWidth: "560px",
        }}
      >
        <h2 style={{ margin: "0 0 8px", color: "#1c2434", fontSize: "18px" }}>
          Access Restricted
        </h2>
        <p style={{ margin: "0 0 18px", color: "#64748b", fontSize: "14px" }}>
          Your assigned admin role does not have permission to view{" "}
          <strong>{section}</strong>.
        </p>
        <button
          type="button"
          onClick={() => onSelectCategory("Dashboard")}
          style={{
            padding: "8px 16px",
            borderRadius: "8px",
            border: "1px solid #d9ccb4",
            background: "#fcf6eb",
            color: "#1c2434",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Back to Dashboard
        </button>
      </section>
    );
  }

  switch (section) {
    case "Dashboard":
      return (
        <DashboardHome
          onNavigate={onSelectCategory}
          canAccessSection={canAccessSection}
        />
      );

    case "Role Access":
      return (
        <RoleBasedAccess
          onLogout={onLogout}
          onAccessChanged={onAccessChanged}
        />
      );

    case "Vendor Onboarding":
    case "Vendor Management":
      return <VendorList />;

    case "User Management":
      return (
        <UserManagementLayout basePath="/dashboard/user-management" />
      );

    case "Restaurant / Dining Management":
      return <Categories />;

    case "Events Management":
      return <ActiveEvents />;

    case "Activities Management":
    case "Offers & Coupons":
      return <ActiveOffers />;

    case "Turf / Sports Management":
      return <Banner />;

    case "Booking Management":
      return <AllBookings />;

    case "Payment Management":
      return <Transactions />;

    case "Location Management":
      return <VendorDetails />;

    case "Reviews & Ratings":
      return <ReviewsDashboard email={email} />;

    case "Notifications":
      return <CancelledBookings />;

    case "Reports & Analytics":
      return <VendorReport />;

    default:
      return (
        <DashboardHome onNavigate={onSelectCategory} />
      );
  }
}

// Admin dashboard
function AdminDashboard({
  session,
  onLogout,
  initialSection = "Dashboard",
  adminAccess,
  accessLoaded,
  refreshAccess,
}) {
  const [activeSection, setActiveSection] =
    useState(initialSection);

  const email = session?.email || "Administrator";

  const navigate = useNavigate();

  const canAccessSection = useCallback(
    (sectionLabel) => {
      if (!accessLoaded || !adminAccess) {
        return true;
      }
      if (adminAccess.superAdmin) {
        return true;
      }
      const requiredKey = SECTION_PERMISSION_KEY[sectionLabel];
      if (!requiredKey) {
        return true;
      }
      const allowedKeys = new Set(adminAccess.permissionKeys || []);
      return allowedKeys.has(requiredKey);
    },
    [accessLoaded, adminAccess]
  );

  const visibleMenuItems = useMemo(
    () => Sidebar.MenuItems.filter((item) => canAccessSection(item)),
    [canAccessSection]
  );

  const handleNavigate = (item) => {
    setActiveSection(item);

    navigate(`/dashboard/${toSlug(item)}`);
  };

  const handleLogout = async () => {
    try {
      await logoutAdmin();
    } catch (error) {
      console.warn(
        "Admin logout request failed:",
        error.message
      );
    } finally {
      sessionStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(EMAIL_KEY);
      sessionStorage.removeItem(ADMIN_ACCESS_KEY);

      onLogout();

      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="admin-app-layout">
      <Sidebar
        defaultActive={activeSection}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      >
        <Sidebar.Brand />
        <Sidebar.Menu items={visibleMenuItems} />
        <Sidebar.Logout />
      </Sidebar>

      <main className="admin-dashboard-main">
        <header className="admin-dashboard-header">
          <div>
            <p className="admin-dashboard-eyebrow">
              CITYSPACE / ADMIN PORTAL
            </p>

            <h1>{activeSection}</h1>
          </div>

          <div className="admin-dashboard-user">
            <span className="admin-dashboard-avatar">
              {email.charAt(0).toUpperCase() || "A"}
            </span>

            <span>{email}</span>
            {adminAccess?.role && (
              <span
                style={{
                  padding: "3px 9px",
                  borderRadius: "999px",
                  background: "#fcf6eb",
                  border: "1px solid #ebe2ce",
                  color: "#855204",
                  fontSize: "11px",
                  fontWeight: 600,
                }}
              >
                {adminAccess.role}
              </span>
            )}
          </div>
        </header>

        <div className="admin-dashboard-content">
          <DashboardContent
            section={activeSection}
            email={email}
            onLogout={handleLogout}
            onSelectCategory={handleNavigate}
            canAccessSection={canAccessSection}
            accessLoaded={accessLoaded}
            onAccessChanged={refreshAccess}
          />
        </div>
      </main>
    </div>
  );
}

// Dashboard route handler
function ProtectedDashboard({ session, onLogout }) {
  const location = useLocation();
  const email = session?.email || "Administrator";
  const [adminAccess, setAdminAccess] = useState(() => {
    try {
      const cached = JSON.parse(sessionStorage.getItem(ADMIN_ACCESS_KEY) || "null");
      if (cached && cached.email && cached.email.toLowerCase() === email.toLowerCase()) {
        return cached;
      }
    } catch {
      // ignore invalid cache
    }
    return null;
  });
  const [accessLoaded, setAccessLoaded] = useState(() => adminAccess !== null);

  const refreshAccess = useCallback(async () => {
    if (!email || email === "Administrator") {
      setAccessLoaded(true);
      return;
    }
    try {
      const response = await getAdminAccess(email);
      const data = response.data || null;
      setAdminAccess(data);
      if (data) {
        sessionStorage.setItem(ADMIN_ACCESS_KEY, JSON.stringify(data));
      }
    } catch (error) {
      console.warn("Could not load admin role permissions:", error.message);
    } finally {
      setAccessLoaded(true);
    }
  }, [email]);

  useEffect(() => {
    refreshAccess();
  }, [refreshAccess]);

  const selected = useMemo(() => {
    const slug = location.pathname
      .split("/")
      .filter(Boolean)[1];

    if (!slug) return "Dashboard";

    return (
      navItems.find(
        (item) => toSlug(item) === slug
      ) || "Dashboard"
    );
  }, [location.pathname]);

  return (
    <AdminDashboard
      key={selected}
      initialSection={selected}
      session={session}
      onLogout={onLogout}
      adminAccess={adminAccess}
      accessLoaded={accessLoaded}
      refreshAccess={refreshAccess}
    />
  );
}

// Main App
function App() {
  const [session, setSession] = useState(readSession);

  const dashboardSession = session || {
    email: "Administrator",
    authenticated: true,
  };

  const handleLogout = useCallback(() => {
    setSession(null);
  }, []);

  return (
    <Routes>
      {/* Open the dashboard only when an authenticated session exists. */}
      <Route
        path="/"
        element={
          <Navigate
            to={session?.authenticated ? "/dashboard" : "/login"}
            replace
          />
        }
      />

      {/* Login page */}
      <Route
        path="/login"
        element={
          session?.authenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <LoginPage />
          )
        }
      />

      {/* Forgot password */}
      <Route
        path="/forgot-password"
        element={<ForgotPasswordPage />}
      />

      {/* OTP verification */}
      <Route
        path="/verify-otp"
        element={<VerifyOtpPage onAuthenticated={setSession} />}
      />

      {/* Dashboard - requires a successful login */}
      <Route
        path="/dashboard/*"
        element={
          session?.authenticated ? (
            <ProtectedDashboard
              session={dashboardSession}
              onLogout={handleLogout}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Unknown routes */}
      <Route
        path="*"
        element={
          <Navigate
            to={session?.authenticated ? "/dashboard" : "/login"}
            replace
          />
        }
      />
    </Routes>
  );
}

export default App;
