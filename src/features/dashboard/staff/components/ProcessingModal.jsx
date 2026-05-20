import { useState } from "react";
import "./ProcessingModal.css";

function ProcessingModal({ request, onClose }) {
  const [status, setStatus] = useState(request.status);
  const [remarks, setRemarks] = useState("");

  function handleUpdate() {
    // TODO: send to API
    console.log("Updated:", { reference: request.reference, status, remarks });
    onClose();
  }

  return (
    <div className="pm-overlay" onClick={onClose}>
      <div className="pm-card" onClick={(e) => e.stopPropagation()}>

        {/* ── Title ────────────────────────────── */}
        <h2 className="pm-title">Update Processing Status</h2>

        {/* ── Request summary ───────────────────── */}
        <div className="pm-summary">
          <p className="pm-summary-ref">
            <span className="pm-summary-ref-id">{request.reference}</span>
            {" — "}{request.user}
          </p>
          <p className="pm-summary-doc">
            {request.document} | Current: {request.status.toLowerCase()}
          </p>
        </div>

        {/* ── Update Status ─────────────────────── */}
        <div className="pm-field-group">
          <p className="pm-field-label">Update Status</p>
          <select
            className="pm-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="Processing">Processing</option>
            <option value="Ready for Release">Ready for Release</option>
            <option value="Released">Released</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {/* ── Remarks ───────────────────────────── */}
        <div className="pm-field-group">
          <p className="pm-field-label">Remarks</p>
          <textarea
            className="pm-textarea"
            rows="3"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
          />
        </div>

        {/* ── Actions ───────────────────────────── */}
        <div className="pm-actions">
          <button className="pm-update-btn" onClick={handleUpdate}>
            Update
          </button>
          <button className="pm-cancel-btn" onClick={onClose}>
            Cancel
          </button>
        </div>

      </div>
    </div>
  );
}

export default ProcessingModal;