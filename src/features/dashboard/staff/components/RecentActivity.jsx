import "./RecentActivity.css";

const COLUMNS = [
  "Reference", "User", "Document",
  "Assigned Staff", "Date", "Status", "Action"
];

function RecentActivity({ activities = [], onViewQueue }) {
  return (
    <div className="recent-activity-card">

      <div className="recent-activity-header">
        <div className="recent-activity-title-row">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          <h2 className="recent-activity-title">Recent Activity</h2>
        </div>
        <button className="view-queue-btn" onClick={onViewQueue}>
          View Process Queue
        </button>
      </div>

      <div className="table-wrapper">
        <table className="activity-table">
          <thead>
            <tr>{COLUMNS.map((col) => <th key={col}>{col}</th>)}</tr>
          </thead>
          <tbody>
            {activities.length === 0 ? (
              <tr>
                <td colSpan={COLUMNS.length} className="table-empty">
                  No recent activity.
                </td>
              </tr>
            ) : (
              activities.map((row) => (
                <tr key={row.id}>
                  <td>{row.reference}</td>
                  <td>{row.user}</td>
                  <td>{row.document}</td>
                  <td>{row.assignedStaff}</td>
                  <td>{row.date}</td>
                  <td>
                    <span className={`status-badge status-${row.status.toLowerCase().replace(/\s+/g, "-")}`}>
                      {row.status}
                    </span>
                  </td>
                  <td><button className="action-btn">View</button></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}

export default RecentActivity;