// StaffDashboard.jsx
// This is the main layout for the staff side of the app.
// It controls which "page" is currently visible on the right side
// and fetches the logged-in staff member's info + dashboard stats from the backend.

// useState: stores which page is active and the data we load
// useEffect: runs code automatically when the component first appears on screen
import { useState, useEffect } from "react";

// api.js handles all communication with the PHP backend.
// We use it here instead of raw fetch() so all requests go through
// the same base URL, auth headers, and error handling.
import api from "../../../assets/api";

// The shared sidebar/layout wrapper used by both staff and student-alumni
import Dashboard from "../Dashboard";

// Components shown on the default "dashboard" home page
import StatCards      from "./components/StatCards";
import RecentActivity from "./components/RecentActivity";

// All the other pages accessible from the sidebar
import VerificationQueue  from "./VerificationQueue";
import ProcessingQueue    from "./ProcessingQueue";
import DocumentReleases   from "./DocumentReleases";
import ReportsAnalytics   from "./ReportsAnalytics";
import TransactionHistory from "./TransactionHistory";
import StaffProfile       from "./StaffProfile";

import "./StaffDashboard.css";

// --- PAGE MAP ---
// Maps each sidebar item ID to the component that should render.
// "dashboard" is handled separately below because it shows StatCards + RecentActivity.
const PAGES = {
  "verification-queue":  (props) => <VerificationQueue  {...props} />,
  "processing-queue":    (props) => <ProcessingQueue    {...props} />,
  "document-releases":   (props) => <DocumentReleases   {...props} />,
  "reports-analytics":   (props) => <ReportsAnalytics   {...props} />,
  "transaction-history": (props) => <TransactionHistory {...props} />,
  "profile":             (props) => <StaffProfile       {...props} />,
};

// --- DASHBOARD HOME CONTENT ---
// This is what appears when the staff member is on the main "dashboard" page.
// It receives stats and activity data as props from StaffDashboard.
function DashboardContent({
  totalRequests   = 0,
  pendingReview   = 0,
  processing      = 0,
  readyForRelease = 0,
  activities      = [],
  onViewQueue,
}) {
  return (
    <div className="staff-dashboard-content">
      {/* Four summary number cards at the top */}
      <StatCards
        totalRequests   ={totalRequests}
        pendingReview   ={pendingReview}
        processing      ={processing}
        readyForRelease ={readyForRelease}
      />

      {/* Table of recent document requests */}
      <RecentActivity
        activities={activities}
        onViewQueue={onViewQueue}
      />
    </div>
  );
}

// --- MAIN STAFF DASHBOARD ---
function StaffDashboard() {
  // Tracks which sidebar item is currently selected
  const [activePage, setActivePage] = useState("dashboard");

  // Stores the logged-in staff member's display info
  const [userName,   setUserName]   = useState("Loading...");
  const [userDetail, setUserDetail] = useState("");

  // Stores the stats shown on the dashboard home page
  const [stats, setStats] = useState({
    totalRequests:   0,
    pendingReview:   0,
    processing:      0,
    readyForRelease: 0,
  });

  // Stores the rows shown in the Recent Activity table
  const [activities, setActivities] = useState([]);

  // --- FETCH USER INFO AND DASHBOARD DATA ---
  // Runs once when the dashboard first loads.
  // Reads the saved user from localStorage (set during login by api.auth.login()),
  // then fetches the full profile and all requests from the backend.
  useEffect(() => {
    // api.getUser() reads the saved user object from localStorage.
    // This was stored automatically when the user logged in via LoginForm.
    const savedUser = api.getUser();

    if (!savedUser) {
      // No saved user means they're not logged in — redirect to login
      window.location.href = "/login";
      return;
    }

    // --- FETCH STAFF PROFILE ---
    // GET /users/:id → returns full profile including employee number
    async function loadProfile() {
      const result = await api.users.getProfile(savedUser.user_id);

      if (result.success && result.data) {
        const { first_name, last_name, employee_number } = result.data;
        setUserName(`${first_name} ${last_name}`);
        setUserDetail(`Employee ID: ${employee_number}`);
      } else {
        console.error("Failed to load staff profile:", result.message);
      }
    }

    // --- FETCH ALL REQUESTS FOR STATS AND RECENT ACTIVITY ---
    // GET /requests → staff receives ALL requests (filtered by role in backend)
    // We compute the stat card numbers client-side from this list.
    async function loadRequests() {
      const result = await api.requests.getAll();

      if (result.success && result.data) {
        const allRequests = result.data;

        // Count requests by status to populate the stat cards
        const totalRequests   = allRequests.length;
        const pendingReview   = allRequests.filter(r => r.status === "submitted").length;
        const processing      = allRequests.filter(r => r.status === "approved").length;
        const readyForRelease = allRequests.filter(r => r.status === "for release").length;

        setStats({ totalRequests, pendingReview, processing, readyForRelease });

        // Show only the 10 most recent requests in the Recent Activity table
        setActivities(allRequests.slice(0, 10));
      } else {
        console.error("Failed to load requests:", result.message);
      }
    }

    loadProfile();
    loadRequests();
  }, []); // Empty [] = only runs once on first load

  // --- HANDLE LOGOUT ---
  // api.auth.logout() clears the token and user from localStorage,
  // then we redirect to the login page.
  function handleLogout() {
    api.auth.logout();
    window.location.href = "/login";
  }

  // --- RENDER THE ACTIVE PAGE ---
  function renderContent() {
    if (activePage === "dashboard") {
      return (
        <DashboardContent
          totalRequests   ={stats.totalRequests}
          pendingReview   ={stats.pendingReview}
          processing      ={stats.processing}
          readyForRelease ={stats.readyForRelease}
          activities      ={activities}
          onViewQueue={() => setActivePage("processing-queue")}
        />
      );
    }

    if (PAGES[activePage]) return PAGES[activePage]({});
    return null;
  }

  return (
    <Dashboard
      role       ="staff"
      activeItem ={activePage}
      onNavigate ={(id) => setActivePage(id)}
      onLogout   ={handleLogout}
      userName   ={userName}
      userDetail ={userDetail}
    >
      {renderContent()}
    </Dashboard>
  );
}

export default StaffDashboard;
