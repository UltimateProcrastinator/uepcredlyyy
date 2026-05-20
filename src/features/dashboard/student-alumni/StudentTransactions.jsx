import "./StudentTransactions.css";

// ── Table columns ─────────────────────────────────────
const COLUMNS = ["Reference", "User", "Document", "Requirements", "Payment Receipt", "Date", "Status", "Actions"];

// ── Helper: sanitize text to prevent XSS ─────────────
// This escapes any special characters before displaying user data.
// Important when data comes from a database or user input.
function safe(value) {
  if (value === null || value === undefined) return "—";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ── Status badge colors ───────────────────────────────
// Maps a status string to a CSS class
function getStatusClass(status = "") {
  const map = {
    "pending":     "status-pending",
    "in progress": "status-in-progress",
    "completed":   "status-completed",
    "rejected":    "status-rejected",
  };
  return map[status.toLowerCase()] ?? "status-pending";
}

// ── Component ─────────────────────────────────────────
// `transactions` will be replaced by real database data later.
// Pass an array of transaction objects as the `transactions` prop.
function StudentTransactions({ transactions = [] }) {
  return (
    <div className="transactions">
      <h2 className="transactions-title">My Transactions</h2>

      <div className="table-wrapper">
        <table className="transactions-table">
          <thead>
            <tr>
              {COLUMNS.map((col) => <th key={col}>{col}</th>)}
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              // Empty state — shown when there's no data yet
              <tr>
                <td colSpan={COLUMNS.length} className="table-empty">
                  No transactions yet.
                </td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <tr key={tx.id}>
                  <td>{safe(tx.reference)}</td>
                  <td>{safe(tx.user)}</td>
                  <td>{safe(tx.document)}</td>
                  <td>{safe(tx.requirements)}</td>
                  <td>{safe(tx.paymentReceipt)}</td>
                  <td>{safe(tx.date)}</td>
                  <td>
                    <span className={`status-badge ${getStatusClass(tx.status)}`}>
                      {safe(tx.status)}
                    </span>
                  </td>
                  <td>
                    <button className="action-btn">View</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default StudentTransactions;
