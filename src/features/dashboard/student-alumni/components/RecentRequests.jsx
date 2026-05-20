import "./RecentRequests.css";

const COLUMNS = ["Reference", "Document", "Requirements", "Payment Receipt", "Date", "Status", "Actions"];

function RecentRequests({ requests = [] }) {
  return (
    <div className="recent-requests-card">
      <h2 className="recent-requests-title">Recent Requests</h2>

      <div className="table-wrapper">
        <table className="requests-table">
          <thead>
            <tr>{COLUMNS.map((col) => <th key={col}>{col}</th>)}</tr>
          </thead>
          <tbody>
            {requests.length === 0 ? (
              <tr>
                <td colSpan={COLUMNS.length} className="table-empty">No requests yet.</td>
              </tr>
            ) : (
              requests.map((req) => (
                <tr key={req.id}>
                  <td>{req.reference}</td>
                  <td>{req.document}</td>
                  <td>{req.requirements}</td>
                  <td>{req.paymentReceipt}</td>
                  <td>{req.date}</td>
                  <td>
                    <span className={`status-badge status-${req.status.toLowerCase().replace(/\s+/g, "-")}`}>
                      {req.status}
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

export default RecentRequests;