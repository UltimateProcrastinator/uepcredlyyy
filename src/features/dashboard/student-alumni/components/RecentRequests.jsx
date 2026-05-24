import { useState } from "react";
import "./RecentRequests.css";
import RequestDetailsModal from "./RequestDetailsModal";

const COLUMNS = [
  "Reference",
  "Document",
  "Requirements",
  "Payment Receipt",
  "Notes",
  "Date",
  "Status",
  "Actions",
];

function RecentRequests({ requests: initialRequests = [] }) {

  const [requests, setRequests] = useState(initialRequests);
  const [selectedRequest, setSelectedRequest] = useState(null);

  // Exclude released requests — they belong in Student Transactions, not here
  const visible = requests.filter(
    (r) => (r.status || "").toLowerCase() !== "released"
  );

  function renderRequirements(requirementsPath) {
    let files = requirementsPath;
    if (typeof files === "string") {
      try {
        files = JSON.parse(files);
      } catch (error) {
        console.error("Invalid requirements JSON:", error);
        return <span>—</span>;
      }
    }
    if (!Array.isArray(files) || files.length === 0) return <span>—</span>;
    return (
      <div className="recent-file-links">
        {files.map((path, index) => (
          <a
            key={index}
            href={`http://localhost/backend/${path}`}
            target="_blank"
            rel="noreferrer"
            className="recent-file-link"
          >
            File {index + 1}
          </a>
        ))}
      </div>
    );
  }

  function renderReceipt(receiptPath) {
    if (!receiptPath) return <span>—</span>;
    return (
      <a
        href={`http://localhost/backend/${receiptPath}`}
        target="_blank"
        rel="noreferrer"
        className="recent-file-link recent-file-link--green"
      >
        View Receipt
      </a>
    );
  }

  return (
    <>
      <div className="recent-requests-card">

        <h2 className="recent-requests-title">Recent Requests</h2>

        <div className="table-wrapper">
          <table className="requests-table">
            <thead>
              <tr>
                {COLUMNS.map((col) => (
                  <th key={col}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={COLUMNS.length} className="table-empty">
                    No requests yet.
                  </td>
                </tr>
              ) : (
                visible.map((req) => (
                  <tr key={req.request_id}>
                    <td>{req.reference_no}</td>
                    <td>{req.doc_name}</td>
                    <td>{renderRequirements(req.requirements_path)}</td>
                    <td>{renderReceipt(req.payment_receipt_path)}</td>
                    <td className="notes-cell">
                      {req.notes?.trim() ? req.notes : "—"}
                    </td>
                    <td>{new Date(req.created_at).toLocaleDateString()}</td>
                    <td>
                      <span
                        className={`status-badge status-${req.status
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="action-btn"
                        onClick={() => setSelectedRequest(req)}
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
      </div>

      {selectedRequest && (
        <RequestDetailsModal
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          onUpdated={(updatedRequest) => {
            setSelectedRequest(updatedRequest);
            setRequests((prev) =>
              prev.map((r) =>
                r.request_id === updatedRequest.request_id ? updatedRequest : r
              )
            );
          }}
        />
      )}
    </>
  );
}

export default RecentRequests;
