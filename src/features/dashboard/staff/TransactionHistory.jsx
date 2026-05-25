// TransactionHistory.jsx
// Shows all completed requests — status "released" or "rejected".
// Staff can search by reference number or user ID, filter by status,
// and click "View" to see the full request details in a modal.

import { useState, useEffect } from "react";
import api from "../../../assets/api";
import "./TransactionHistory.css";

const FINAL_STATUSES = ["released", "rejected"];

function TransactionHistory() {
  const [requests,   setRequests]   = useState([]);
  const [isLoading,  setIsLoading]  = useState(true);
  const [search,     setSearch]     = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedReq,  setSelectedReq]  = useState(null);

  useEffect(() => {
    async function load() {
      const result = await api.requests.getAll();
      if (result.success && result.data) {
        const completed = result.data.filter((r) =>
          FINAL_STATUSES.includes((r.status || "").toLowerCase())
        );
        setRequests(completed);
      }
      setIsLoading(false);
    }
    load();
  }, []);

  const filtered = requests.filter((r) => {
    const ref    = (r.reference_no       || "").toLowerCase();
    const userId = String(r.requester_user_id || "").toLowerCase();
    const q      = search.toLowerCase();
    const matchSearch = ref.includes(q) || userId.includes(q);
    const matchStatus =
      statusFilter === "all" ||
      (r.status || "").toLowerCase() === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="th-page">
      <div className="th-card">

        {/* Toolbar */}
        <div className="th-toolbar">
          <input
            className="th-search"
            type="text"
            placeholder="Search by reference or user ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="th-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="released">Released</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {/* Table */}
        <div className="th-table-wrapper">
          <table className="th-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>User ID</th>
                <th>Document Type</th>
                <th>Date Completed</th>
                <th>Status</th>
                <th>Released By</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="th-empty">Loading history...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="th-empty">No transactions found.</td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr key={r.request_id}>
                    <td className="th-ref">{r.reference_no}</td>
                    <td>{r.requester_user_id ?? r.requester_email ?? "—"}</td>
                    <td>{r.doc_name}</td>
                    <td>
                      {r.verified_at
                        ? new Date(r.verified_at).toLocaleDateString("en-PH")
                        : new Date(r.created_at).toLocaleDateString("en-PH")}
                    </td>
                    <td>
                      <span className={`th-badge th-badge--${(r.status || "").toLowerCase()}`}>
                        {r.status}
                      </span>
                    </td>
                    <td>{r.assigned_staff_name ?? "—"}</td>
                    <td>
                      <button
                        className="th-view-btn"
                        onClick={() => setSelectedReq(r)}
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

      {/* Detail modal */}
      {selectedReq && (
        <TransactionDetailModal
          request={selectedReq}
          onClose={() => setSelectedReq(null)}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// DETAIL MODAL
// Read-only view of the full request. No edits allowed here.
// ---------------------------------------------------------------------------
function TransactionDetailModal({ request, onClose }) {
  const req = request;

  return (
    <div className="th-overlay" onClick={onClose}>
      <div className="th-modal" onClick={(e) => e.stopPropagation()}>

        <div className="th-modal-header">
          <h2 className="th-modal-title">Transaction Details</h2>
          <button className="th-modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Status banner */}
        <div className={`th-modal-banner th-modal-banner--${(req.status || "").toLowerCase()}`}>
          <span>{req.status}</span>
          {req.verified_at && (
            <span className="th-modal-banner-date">
              {new Date(req.verified_at).toLocaleDateString("en-PH", {
                year: "numeric", month: "long", day: "numeric"
              })}
            </span>
          )}
        </div>

        <div className="th-modal-body">

          {/* Info grid */}
          <div className="th-modal-section">
            <p className="th-modal-section-title">Request Information</p>
            <div className="th-modal-grid">
              <ModalField label="Reference No."    value={req.reference_no} />
              <ModalField label="Document Type"    value={req.doc_name} />
              <ModalField label="Requestee"        value={req.requester_name} />
              <ModalField label="User ID"          value={req.requester_user_id ?? "—"} />
              <ModalField label="Email"            value={req.requester_email} />
              <ModalField label="Role"             value={req.requester_role} />
              <ModalField label="Priority"         value={req.priority === "rush" ? "Rush (+₱100)" : "Normal"} />
              <ModalField label="Total Fee"        value={`₱${(req.total_fee ?? 0).toFixed(2)}`} />
              <ModalField label="Assigned Staff"   value={req.assigned_staff_name ?? "Unassigned"} />
              <ModalField label="Date Submitted"   value={new Date(req.created_at).toLocaleDateString("en-PH")} />
            </div>
          </div>

          {/* Notes */}
          {req.notes && (
            <div className="th-modal-section">
              <p className="th-modal-section-title">Notes / Remarks</p>
              <p className="th-modal-notes">{req.notes}</p>
            </div>
          )}

          {/* Files */}
          <div className="th-modal-section">
            <p className="th-modal-section-title">Uploaded Files</p>
            <div className="th-modal-files">
              {Array.isArray(req.requirements_path) && req.requirements_path.length > 0 ? (
                req.requirements_path.map((path, i) => (
                  <a
                    key={i}
                    href={`http://localhost/backend/${path}`}
                    target="_blank"
                    rel="noreferrer"
                    className="th-modal-file-link th-modal-file-link--blue"
                  >
                    Requirement {i + 1}
                  </a>
                ))
              ) : (
                <span className="th-modal-no-file">No requirements uploaded.</span>
              )}
              {req.payment_receipt_path ? (
                <a
                  href={`http://localhost/backend/${req.payment_receipt_path}`}
                  target="_blank"
                  rel="noreferrer"
                  className="th-modal-file-link th-modal-file-link--green"
                >
                  Payment Receipt
                </a>
              ) : (
                <span className="th-modal-no-file">No receipt uploaded.</span>
              )}
            </div>
          </div>

        </div>

        <div className="th-modal-footer">
          <button className="th-modal-close-btn" onClick={onClose}>Close</button>
        </div>

      </div>
    </div>
  );
}

function ModalField({ label, value }) {
  return (
    <div className="th-modal-field">
      <p className="th-modal-field-label">{label}</p>
      <p className="th-modal-field-value">{value ?? "—"}</p>
    </div>
  );
}

export default TransactionHistory;
