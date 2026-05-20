import { useState } from "react";
import "./VerificationModal.css";

const CHECKLIST = [
  { id: "no-balance",      label: "No unpaid balance"    },
  { id: "clearance",       label: "Completed clearance"  },
  { id: "academic-record", label: "Valid academic record" },
];

function VerificationModal({ request, onClose }) {
  const [checked, setChecked] = useState({
    "no-balance":      false,
    "clearance":       false,
    "academic-record": false,
  });
  const [notes,  setNotes]  = useState("");
  const [status, setStatus] = useState("Pending");

  function toggleCheck(id) {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleSave() {
    // TODO: send to API
    console.log("Saved:", { checked, notes, status });
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>

        {/* ── Personal Information ──────────────── */}
        <div className="modal-personal-info">
          <div className="modal-section-title">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4A90D9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            <span>Personal Information</span>
          </div>

          <div className="modal-info-grid">
            <div className="modal-info-field">
              <p className="modal-info-label">Reference Number</p>
              <p className="modal-info-value">{request.reference}</p>
            </div>
            <div className="modal-info-field">
              <p className="modal-info-label">Document Type</p>
              <p className="modal-info-value">{request.document}</p>
            </div>
            <div className="modal-info-field">
              <p className="modal-info-label">Full Name</p>
              <p className="modal-info-value">{request.user}</p>
            </div>
            <div className="modal-info-field">
              <p className="modal-info-label">User Type</p>
              <span className="modal-user-type-badge">
                {request.userType ?? "Student"}
              </span>
            </div>
            <div className="modal-info-field">
              <p className="modal-info-label">User ID</p>
              <p className="modal-info-value">{request.userId}</p>
            </div>
            <div className="modal-info-field">
              <p className="modal-info-label">Submission Date</p>
              <p className="modal-info-value">{request.date}</p>
            </div>
          </div>
        </div>

        {/* ── Requirements Document ─────────────── */}
        <div className="modal-field-group">
          <p className="modal-field-label">Requirements Document</p>
          <div className="modal-file-row modal-file-row--blue">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4A90D9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66L9.41 17.41a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
            </svg>
            <span>requirements_{request.reference}.pdf</span>
          </div>
        </div>

        {/* ── Payment Receipt ───────────────────── */}
        <div className="modal-field-group">
          <p className="modal-field-label">Payment Receipt</p>
          <div className="modal-file-row modal-file-row--green">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#27AE60" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            <span>receipt_{request.reference}.pdf</span>
          </div>
        </div>

        {/* ── Eligibility Checklist ─────────────── */}
        <div className="modal-field-group">
          <p className="modal-field-label">
            Eligibility Checklist
            <span className="modal-required"> *</span>
          </p>
          {CHECKLIST.map((item) => (
            <div key={item.id} className="modal-checklist-item">
              <input
                type="checkbox"
                id={item.id}
                checked={checked[item.id]}
                onChange={() => toggleCheck(item.id)}
                className="modal-checkbox"
              />
              <label htmlFor={item.id}>{item.label}</label>
            </div>
          ))}
        </div>

        {/* ── Discrepancy Notes ─────────────────── */}
        <div className="modal-field-group">
          <p className="modal-field-label">Discrepancy Notes</p>
          <textarea
            className="modal-textarea"
            rows="3"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {/* ── Update Status ─────────────────────── */}
        <div className="modal-field-group">
          <p className="modal-field-label">Update Status</p>
          <select
            className="modal-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="Pending">Pending</option>
            <option value="Under Review">Under Review</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {/* ── Actions ──────────────────────────── */}
        <div className="modal-actions">
          <button className="modal-save-btn"   onClick={handleSave}>Save Changes</button>
          <button className="modal-cancel-btn" onClick={onClose}>Cancel</button>
        </div>

      </div>
    </div>
  );
}

export default VerificationModal;