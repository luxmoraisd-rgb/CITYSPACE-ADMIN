
import { useCallback, useMemo, useState } from "react";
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
import HomepageSection from "./Components/HomePage/Homepage.jsx";
import Banner from "./Components/Banner/Banner.jsx";
import Categories from "./Components/Categories/Categories.jsx";

import {
  loginAdmin,
  logoutAdmin,
  requestPasswordReset,
  verifyAdminOtp,
  resendAdminOtp,
} from "./Api/adminApi.js";

import "./App.css";

const SESSION_KEY = "cityspace-admin-session";
const EMAIL_KEY = "cityspace-admin-auth-email";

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
function LoginPage({ onAuthenticated }) {
  const navigate = useNavigate();

  const handleLogin = async (email, password) => {
    const response = await loginAdmin({ email, password });
    const payload = response?.data ?? response;

    const token =
      payload?.accessToken ||
      payload?.access_token ||
      payload?.token ||
      "";

    const session = {
      ...payload,
      accessToken: token,
      email,
      authenticated: true,
    };

    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify(session)
    );

    sessionStorage.setItem(EMAIL_KEY, email);

    onAuthenticated(session);

    navigate("/dashboard", { replace: true });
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

    sessionStorage.setItem(EMAIL_KEY, email);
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
                state: { email },
              })
            }
          />
        </ForgotPassword.Content>
      </ForgotPassword>
    </AuthLayout>
  );
}

// OTP verification page
function VerifyOtpPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const email =
    location.state?.email ||
    sessionStorage.getItem(EMAIL_KEY) ||
    "";

  return (
    <AuthLayout>
      <OTPVerification>
        <OTPVerification.Content>
          <OTPVerification.Form
            email={email}
            onBack={() => navigate("/forgot-password")}
            onVerify={(otp, currentEmail) =>
              verifyAdminOtp(currentEmail, otp)
            }
            onResend={(currentEmail) =>
              resendAdminOtp(currentEmail)
            }
            onChangeEmail={async (nextEmail) => {
              await requestPasswordReset(nextEmail);

              sessionStorage.setItem(
                EMAIL_KEY,
                nextEmail
              );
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
  "Content Management",
  "Reviews & Ratings",
  "Notifications",
  "Reports & Analytics",
  "Admin Settings",
];

// Dashboard home
function DashboardHome({ onNavigate }) {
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
      "Events Management",
      "Manage published events",
      "◇",
    ],
    [
      "Activities Management",
      "Manage activities and offers",
      "◎",
    ],
    [
      "Reports & Analytics",
      "Review platform reports",
      "▥",
    ],
  ];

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
}) {
  switch (section) {
    case "Dashboard":
      return (
        <DashboardHome onNavigate={onSelectCategory} />
      );

    case "Role Access":
      return <RoleBasedAccess onLogout={onLogout} />;

    case "Vendor Onboarding":
    case "Vendor Management":
      return <VendorList />;

    case "User Management":
      return (
        <ManagementPage
          section="User Management"
          email={email}
          onSelectCategory={onSelectCategory}
          onLogout={onLogout}
        />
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
      return (
        <ManagementPage
          section="Booking Management"
          email={email}
          onSelectCategory={onSelectCategory}
          onLogout={onLogout}
        />
      );

    case "Payment Management":
      return <ConfirmedBookings />;

    case "Location Management":
      return <VendorDetails />;

    case "Content Management":
      return <HomepageSection />;

    case "Reviews & Ratings":
      return <PendingBookings />;

    case "Notifications":
      return <CancelledBookings />;

    case "Reports & Analytics":
      return <VendorReport />;

    case "Admin Settings":
      return <AllBookings />;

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
}) {
  const [activeSection, setActiveSection] =
    useState(initialSection);

  const email = session?.email || "Administrator";

  const navigate = useNavigate();

  const handleNavigate = (item) => {
    setActiveSection(item);

    navigate(`/dashboard/${toSlug(item)}`);
  };

  const handleLogout = async () => {
    try {
      await logoutAdmin(session?.accessToken || "");
    } catch (error) {
      console.warn(
        "Admin logout request failed:",
        error.message
      );
    } finally {
      sessionStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(EMAIL_KEY);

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
        <Sidebar.Menu />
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
          </div>
        </header>

        <div className="admin-dashboard-content">
          <DashboardContent
            section={activeSection}
            email={email}
            onLogout={handleLogout}
            onSelectCategory={handleNavigate}
          />
        </div>
      </main>
    </div>
  );
}

// Dashboard route handler
function ProtectedDashboard({ session, onLogout }) {
  const location = useLocation();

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
            <LoginPage onAuthenticated={setSession} />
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
        element={<VerifyOtpPage />}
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
