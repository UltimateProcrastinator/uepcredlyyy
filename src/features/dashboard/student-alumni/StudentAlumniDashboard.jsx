import { useState } from "react";
import Dashboard from "../../dashboard/Dashboard";
import StatCards from "./components/StatCards";
import RecentRequests from "./components/RecentRequests";
import StudentNewRequest from "./StudentNewRequest";
import StudentTracking from "./StudentTracking";
import StudentTransactions from "./StudentTransactions";
import UserProfile from "./UserProfile";
import "./StudentAlumniDashboard.css";

const PAGES = {
  dashboard: null,
  "new-request": (props) => <StudentNewRequest {...props} />,
  tracking: (props) => <StudentTracking {...props} />,
  transactions: (props) => <StudentTransactions {...props} />,
  profile:       (props) => <UserProfile        {...props} />
};

// Dashboard tab — now just assembles components
function DashboardContent({
  totalRequests = 0,
  inProgress = 0,
  completed = 0,
  requests = [],
}) {
  return (
    <div className="student-dashboard">
      <StatCards
        totalRequests={totalRequests}
        inProgress={inProgress}
        completed={completed}
      />
      <RecentRequests requests={requests} />
    </div>
  );
}

function StudentDashboard({
  userName = "Juan Dela Cruz",
  userDetail = "Student ID: 123456",
}) {
  const [activePage, setActivePage] = useState("dashboard");

  function renderContent() {
    if (activePage === "dashboard") return <DashboardContent />;
    if (PAGES[activePage]) return PAGES[activePage]({});
    return <p style={{ padding: 32, color: "#aaa" }}>Coming soon.</p>;
  }

  return (
    <Dashboard
      role="student"
      activeItem={activePage}
      onNavigate={(id) => setActivePage(id)}
      onLogout={() => console.log("logout")}
      userName={userName}
      userDetail={userDetail}
    >
      {renderContent()}
    </Dashboard>
  );
}

export default StudentDashboard;
