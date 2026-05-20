import {
  TotalIcon,
  PendingIcon,
  ProcessingIcon,
  ReleaseIcon,
} from "./icons/DashboardIcons";
import "./StatCards.css";

function StatCard({ icon, label, count }) {
  return (
    <div className="staff-stat-card">
      <div className="staff-stat-top">
        <div className="staff-stat-icon">{icon}</div>
        <div className="staff-stat-text">
          <p className="staff-stat-label">{label}</p>
          <p className="staff-stat-count">{count}</p>
        </div>
      </div>
    </div>
  );
}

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