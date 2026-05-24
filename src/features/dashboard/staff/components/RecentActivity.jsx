// RecentActivity.jsx
// Shows a table of the most recent document requests on the staff dashboard.
// The rows are passed in as props from StaffDashboard, which fetches them
// from the backend via api.requests.getAll().
//
// Clicking "View" on a row opens:
//   - VerificationModal  → for requests with status: submitted, for compliance, rejected
//   - ProcessingModal    → for requests with status: approved, for release, released

import { useState } from "react";
import VerificationModal from "./VerificationModal";
import ProcessingModal   from "./ProcessingModal";
import "./RecentActivity.css";

// Column headers for the table — defined once here so they're easy to update
const COLUMNS = [
  "Reference",
  "User",
  "Document",
  "Assigned Staff",
  "Date",
  "Status",
  "Action",
];

// Statuses that belong to the verification stage (before approval)
const VERIFICATION_STATUSES = ["submitted", "for compliance", "rejected"];

// Props:
//   activities  - array of request objects from the backend (default: empty array)
//   onViewQueue - function to call when "View Process Queue" is clicked
function RecentActivity({ activities = [], onViewQueue }) {

  const [selectedReq, setSelectedReq] = useState(null);

  // Determine which modal to show based on the request's current status
  function getModalType(status = "") {
    return VERIFICATION_STATUSES.includes(status.toLowerCase())
      ? "verification"
      : "processing";
  }

  // Called by either modal after a successful save.
  // Updates the row in-place so the table reflects the new status
  // without needing a full page reload.
  function handleSave(updatedRequest) {
    setSelectedReq(null);
    // Bubble up to StaffDashboard if it ever needs to refresh stats —
    // for now we just close the modal. The parent refetches on next load.
  }

  const modalType = selectedReq ? getModalType(selectedReq.status) : null;

  return (
    <div className="recent-activity-card">

      {/* Card header: title on the left, button on the right */}
      <div className="recent-activity-header">
        <div className="recent-activity-title-row">
          {/* Clock icon */}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="#888" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          <h2 className="recent-activity-title">Recent Activity</h2>
        </div>

        {/* Navigates to the Processing Queue page */}
        <button className="view-queue-btn" onClick={onViewQueue}>
          View Process Queue
        </button>
      </div>

      {/* Scrollable table wrapper (handles overflow on small screens) */}
      <div className="table-wrapper">
        <table className="activity-table">
          <thead>
            <tr>
              {COLUMNS.map((col) => (
                <th key={col}>{col}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {activities.length === 0 ? (
              // Show a placeholder message when there's no data yet
              <tr>
                <td colSpan={COLUMNS.length} className="table-empty">
                  No recent activity.
                </td>
              </tr>
            ) : (
              // Render one row per activity using backend field names
              activities
              .filter((row) => (row.status || "").toLowerCase() !== "released")
              .map((row) => (
                <tr key={row.request_id}>
                  <td>{row.reference_no}</td>
                  <td>{row.requester_name}</td>
                  <td>{row.doc_name}</td>
                  {/* verified_by_name is null until a staff member approves it */}
                  <td>{row.verified_by_name || "Unassigned"}</td>
                  {/* Format the ISO date string to a readable local date */}
                  <td>{new Date(row.created_at).toLocaleDateString()}</td>
                  <td>
                    {/*
                      Status badge color changes based on the status text.
                      CSS class is built by replacing spaces with dashes.
                      e.g. "for release" → "status-for-release"
                    */}
                    <span className={`status-badge status-${row.status.toLowerCase().replace(/\s+/g, "-")}`}>
                      {row.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="action-btn"
                      onClick={() => setSelectedReq(row)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODALS — only one renders at a time based on the selected request's status */}
      {selectedReq && modalType === "verification" && (
        <VerificationModal
          request={selectedReq}
          onClose={() => setSelectedReq(null)}
          onSave={handleSave}
        />
      )}

      {selectedReq && modalType === "processing" && (
        <ProcessingModal
          request={selectedReq}
          onClose={() => setSelectedReq(null)}
          onSave={handleSave}
        />
      )}

    </div>
  );
}

export default RecentActivity;
