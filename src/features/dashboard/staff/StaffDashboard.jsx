import { useState } from "react";
import Dashboard from "../Dashboard";
import StatCards from "./components/StatCards";
import RecentActivity from "./components/RecentActivity";
import VerificationQueue from "./VerificationQueue";
import ProcessingQueue from "./ProcessingQueue";
import DocumentReleases from "./DocumentReleases";
import ReportsAnalytics from "./ReportsAnalytics";
import TransactionHistory from "./TransactionHistory";
import StaffProfile from "./StaffProfile";
import "./StaffDashboard.css";

const PAGES = {
  dashboard:             null,
  "verification-queue":  (props) => <VerificationQueue  {...props} />,
  "processing-queue":    (props) => <ProcessingQueue    {...props} />,
  "document-releases":   (props) => <DocumentReleases   {...props} />,
  "reports-analytics":   (props) => <ReportsAnalytics   {...props} />,
  "transaction-history": (props) => <TransactionHistory {...props} />,
  profile:               (props) => <StaffProfile        {...props} />,
};

function DashboardContent({
  totalRequests   = 0,
  pendingReview   = 0,
  processing      = 0,
  readyForRelease = 0,
  activities      = [],
}) {
  return (
    <div className="staff-dashboard-content">
      <StatCards
        totalRequests   = {totalRequests}
        pendingReview   = {pendingReview}
        processing      = {processing}
        readyForRelease = {readyForRelease}
      />
      <RecentActivity activities={activities} />
    </div>
  );
}

function StaffDashboard({
  userName   = "Example Dela Example",
  userDetail = "Employee ID: 123456",
}) {
  const [activePage, setActivePage] = useState("dashboard");

  function renderContent() {
    if (activePage === "dashboard") return <DashboardContent />;
    if (PAGES[activePage]) return PAGES[activePage]({});
    return null;
  }

  return (
    <Dashboard
      role="staff"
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

export default StaffDashboard;