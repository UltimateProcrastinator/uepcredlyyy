// StudentTransactions.jsx
// Shows the full list of the student/alumni's document requests as transactions.
// Fetches from GET /requests on first load — backend returns only their own requests.
//
// Backend field names used:
//   request_id           - unique ID (React key)
//   reference_no         - e.g. REQ-2024-A1B2C3
//   requester_name       - full name of the requester
//   doc_name             - document type name
//   requirements_path    - array of file paths
//   payment_receipt_path - single file path
//   created_at           - ISO date string
//   status               - current request status

import { useState, useEffect } from "react";
import api from "../../../assets/api";
import "./StudentTransactions.css";

const COLUMNS = [
  "Reference", "Document", "Requirements",
  "Payment Receipt", "Date", "Status", "Actions"
];

function StudentTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [isLoading,    setIsLoading]    = useState(true);
  const [error,        setError]        = useState("");

  // -------------------------------------------------------------------------
  // FETCH ON FIRST LOAD
  // GET /requests → backend returns only this student/alumni's own requests.
  // We show all of them here (unlike the dashboard which only shows 5).
  // -------------------------------------------------------------------------
  useEffect(() => {
    async function loadTransactions() {
      const result = await api.requests.getAll();

      if (result.success && result.data) {
        setTransactions(result.data);
      } else {
        setError("Failed to load transactions. Please try again.");
        console.error("Failed to load transactions:", result.message);
      }

      setIsLoading(false);
    }

    loadTransactions();
  }, []); // Empty [] = only runs once on first load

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

            {/* Loading state */}
            {isLoading && (
              <tr>
                <td colSpan={COLUMNS.length} className="table-empty">
                  Loading transactions...
                </td>
              </tr>
            )}

            {/* Error state */}
            {!isLoading && error && (
              <tr>
                <td colSpan={COLUMNS.length} className="table-empty" style={{ color: "#e53e3e" }}>
                  {error}
                </td>
              </tr>
            )}

            {/* Empty state */}
            {!isLoading && !error && transactions.length === 0 && (
              <tr>
                <td colSpan={COLUMNS.length} className="table-empty">
                  No transactions yet.
                </td>
              </tr>
            )}

            {/* Data rows */}
            {!isLoading && !error && transactions.map((tx) => (
              <tr key={tx.request_id}>

                {/* reference_no: e.g. REQ-2024-A1B2C3 */}
                <td>{tx.reference_no}</td>

                {/* doc_name: document type */}
                <td>{tx.doc_name}</td>

                {/* requirements_path: array — show file count */}
                <td>
                  {Array.isArray(tx.requirements_path)
                    ? `${tx.requirements_path.length} file(s)`
                    : "—"}
                </td>

                {/* payment_receipt_path: show Uploaded or — */}
                <td>{tx.payment_receipt_path ? "Uploaded" : "—"}</td>

                {/* created_at: format to readable date */}
                <td>{new Date(tx.created_at).toLocaleDateString()}</td>

                <td>
                  <span className={`status-badge status-${tx.status.toLowerCase().replace(/\s+/g, "-")}`}>
                    {tx.status}
                  </span>
                </td>

                <td>
                  <button className="action-btn">View</button>
                </td>
              </tr>
            ))}

          </tbody>
        </table>
      </div>
    </div>
  );
}

export default StudentTransactions;