// StatCards.jsx
// Displays four summary number cards at the top of the staff dashboard:
// Total Requests, Pending Review, Processing, and Ready for Release.
// The numbers are passed in as props from StaffDashboard.

import {
  TotalIcon,
  PendingIcon,
  ProcessingIcon,
  ReleaseIcon,
} from "./icons/DashboardIcons";
import "./StatCards.css";

// --- SINGLE CARD ---
// Renders one stat card with an icon, a label, and a number.
// Props:
//   icon  - the SVG icon component to display
//   label - the text label (e.g. "Total Requests")
//   count - the number to display (comes from the backend)
function StatCard({ icon, label, count }) {
  return (
    <div className="staff-stat-card">
      <div className="staff-stat-top">
        {/* Icon on the left */}
        <div className="staff-stat-icon">{icon}</div>

        {/* Label and number on the right */}
        <div className="staff-stat-text">
          <p className="staff-stat-label">{label}</p>
          <p className="staff-stat-count">{count}</p>
        </div>
      </div>
    </div>
  );
}

// --- ALL FOUR CARDS ---
// Props come from StaffDashboard, which fetches them from the backend.
// Default values of 0 are shown while the data is still loading.
function StatCards({
  totalRequests   = 0,
  pendingReview   = 0,
  processing      = 0,
  readyForRelease = 0,
}) {
  return (
    <div className="staff-stat-cards-row">
      <StatCard icon={<TotalIcon />}      label="Total Requests"    count={totalRequests}   />
      <StatCard icon={<PendingIcon />}    label="Pending Review"    count={pendingReview}   />
      <StatCard icon={<ProcessingIcon />} label="Processing"        count={processing}      />
      <StatCard icon={<ReleaseIcon />}    label="Ready for Release" count={readyForRelease} />
    </div>
  );
}

export default StatCards;
