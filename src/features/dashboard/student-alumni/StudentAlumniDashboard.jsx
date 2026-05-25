// StudentAlumniDashboard.jsx
// This is the main layout for the student/alumni side of the app.
// It controls which "page" is currently visible on the right side
// and fetches the logged-in user's info + their request stats from the backend.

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
import RecentRequests from "./components/RecentRequests";

// All the other pages accessible from the sidebar
import StudentNewRequest   from "./StudentNewRequest";
import StudentTracking     from "./StudentTracking";
import StudentTransactions from "./StudentTransactions";
import UserProfile         from "./UserProfile";

import "./StudentAlumniDashboard.css";

// --- PAGE MAP ---
// Maps each sidebar item ID to the component that should render.
// "dashboard" is handled separately below because it shows StatCards + RecentRequests.
const PAGES = {
  "new-request":  (props) => <StudentNewRequest   {...props} />,
  "tracking":     (props) => <StudentTracking     {...props} />,
  "transactions": (props) => <StudentTransactions {...props} />,
  "profile":      (props) => <UserProfile         {...props} />,
};

// --- DASHBOARD HOME CONTENT ---
// This is what appears when the student/alumni is on the main "dashboard" page.
// It receives stats and recent requests as props from StudentAlumniDashboard.
function DashboardContent({
  totalRequests = 0,
  inProgress    = 0,
  completed     = 0,
  requests      = [],
}) {
  return (
    <div className="student-dashboard">
      {/* Three summary number cards at the top */}
      <StatCards
        totalRequests={totalRequests}
        inProgress={inProgress}
        completed={completed}
      />

      {/* Table of the user's recent document requests */}
      <RecentRequests requests={requests} />
    </div>
  );
}

// --- MAIN STUDENT/ALUMNI DASHBOARD ---
function StudentAlumniDashboard() {
  // Tracks which sidebar item is currently selected
  const [activePage, setActivePage] = useState("dashboard");

  // Stores the logged-in user's display info
  const [userName,   setUserName]   = useState("Loading...");
  const [userDetail, setUserDetail] = useState("");

  // Stores the stats shown on the dashboard home page
  const [stats, setStats] = useState({
    totalRequests: 0,
    inProgress:    0,
    completed:     0,
  });

  // Stores the rows shown in the Recent Requests table
  const [requests, setRequests] = useState([]);

  // --- FETCH USER INFO AND DASHBOARD DATA ---
  // Runs once when the dashboard first loads.
  // Reads the saved user from localStorage (set during login by api.auth.login()),
  // then fetches the full profile and their requests from the backend.
  useEffect(() => {
    // api.getUser() reads the saved user object from localStorage.
    // This was stored automatically when the user logged in via LoginForm.
    const savedUser = api.getUser();

    if (!savedUser) {
      // No saved user means they're not logged in — redirect to login
      window.location.href = "/login";
      return;
    }

    // --- FETCH USER PROFILE ---
    // GET /users/:id → returns full profile including student/alumni number
    async function loadProfile() {
      const result = await api.users.getProfile(savedUser.user_id);

      if (result.success && result.data) {
        const data = result.data;
        setUserName(`${data.first_name} ${data.last_name}`);

        // Show the right ID number depending on their role
        if (data.role === "student") {
          setUserDetail(`Student No: ${data.student_number}`);
        } else if (data.role === "alumni") {
          setUserDetail(`Alumni No: ${data.alumni_number}`);
        }
      } else {
        console.error("Failed to load profile:", result.message);
      }
    }

    // --- FETCH USER'S REQUESTS FOR STATS AND RECENT LIST ---
    // GET /requests → students/alumni only receive their own requests (filtered by backend)
    // We compute the stat card numbers client-side from this list.
    async function loadRequests() {
      const result = await api.requests.getAll();

      if (result.success) {
        const allRequests = result.data ?? [];

        const totalRequests = allRequests.length;
        const inProgress    = allRequests.filter(r =>
          ["submitted", "approved", "for compliance"].includes(r.status)
        ).length;
        const completed     = allRequests.filter(r =>
          r.status === "released"
        ).length;

        setStats({ totalRequests, inProgress, completed });
        setRequests(allRequests.slice(0, 5));
      } else {
        console.error("Failed to load requests:", result.message);
      }
      // removed setIsLoading — it doesn't exist in this component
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
          totalRequests={stats.totalRequests}
          inProgress={stats.inProgress}
          completed={stats.completed}
          requests={requests}
        />
      );
    }

    if (PAGES[activePage]) return PAGES[activePage]({});
    return <p style={{ padding: 32, color: "#aaa" }}>Coming soon.</p>;
  }

  return (
    <Dashboard
      role       ="student"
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

export default StudentAlumniDashboard;
