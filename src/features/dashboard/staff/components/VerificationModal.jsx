// VerificationModal.jsx
// Pop-up modal for reviewing a verification request.
// Staff can check eligibility items, add notes, change the status, and save.
//
// Props:
//   request - the row object from VerificationQueue (uses backend field names)
//   onClose - close the modal without saving
//   onSave  - called after a successful save with the updated request object

import { useState } from "react";
import api from "../../../../assets/api";
import "./VerificationModal.css";

// Eligibility checkboxes — add or remove items here as needed
const CHECKLIST = [
  { id: "no-balance",      label: "No unpaid balance"    },
  { id: "clearance",       label: "Completed clearance"  },
  { id: "academic-record", label: "Valid academic record" },
];

function VerificationModal({ request, onClose, onSave }) {
  // All checkboxes start unchecked
  const [checked, setChecked] = useState({
    "no-balance":      false,
    "clearance":       false,
    "academic-record": false,
  });
  const [notes,        setNotes]        = useState(request.notes || "");
  const [status,       setStatus]       = useState(request.status);
  const [isSaving,     setIsSaving]     = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Flip one checkbox between true and false
  function toggleCheck(id) {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  // Send the status update to the backend via api.js
  async function handleSave() {
    setIsSaving(true);
    setErrorMessage("");

    try {

      const formData = new FormData();

      formData.append("status", status);
      formData.append("notes", notes);

      // FIX: Always send the existing file paths back to the backend.
      // Without this, updateStatus() sees empty existing_requirements and
      // existing_receipt, and overwrites the DB columns with [] and null,
      // wiping out the files the student uploaded.
      formData.append(
        "existing_requirements",
        JSON.stringify(
          Array.isArray(request.requirements_path)
            ? request.requirements_path
            : []
        )
      );
      formData.append(
        "existing_receipt",
        request.payment_receipt_path ?? ""
      );

      const result = await api.requests.updateStatus(
        request.request_id,
        formData
      );

      if (result.success) {

        onSave({
          ...request,
          status,
          notes,
        });

      } else {
        setErrorMessage(
          result.message || "Failed to save."
        );
      }

    } catch (error) {

      console.error(error);

      setErrorMessage(
        "Something went wrong."
      );

    } finally {

      setIsSaving(false);

    }
  }

  return (
    // Clicking the dark overlay closes the modal
    <div className="modal-overlay" onClick={onClose}>
      {/* stopPropagation prevents clicks inside from closing the modal */}
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>

        {/* Personal Information */}
        <div className="modal-personal-info">
          <div className="modal-section-title">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="#4A90D9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            <span>Personal Information</span>
          </div>
          <div className="modal-info-grid">
            <div className="modal-info-field">
              <p className="modal-info-label">Reference Number</p>
              {/* Backend field name: reference_no */}
              <p className="modal-info-value">{request.reference_no}</p>
            </div>
            <div className="modal-info-field">
              <p className="modal-info-label">Document Type</p>
              {/* Backend field name: doc_name */}
              <p className="modal-info-value">{request.doc_name}</p>
            </div>
            <div className="modal-info-field">
              <p className="modal-info-label">Full Name</p>
              {/* Backend field name: requester_name */}
              <p className="modal-info-value">{request.requester_name}</p>
            </div>
            <div className="modal-info-field">
              <p className="modal-info-label">User Type</p>
              {/* Backend field name: requester_role */}
              <span className="modal-user-type-badge">
                {request.requester_role ?? "Student"}
              </span>
            </div>
            <div className="modal-info-field">
              <p className="modal-info-label">Email</p>
              {/* Backend field name: requester_email */}
              <p className="modal-info-value">{request.requester_email}</p>
            </div>
            <div className="modal-info-field">
              <p className="modal-info-label">Submission Date</p>
              {/* Format the ISO date string to a readable date */}
              <p className="modal-info-value">
                {new Date(request.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        {/* Requirements Documents */}
        <div className="modal-field-group">
          <p className="modal-field-label">Requirements Documents</p>
          {/*
            requirements_path is an array of file paths stored in the backend.
            We show each one as a link. The path is relative to htdocs/backend/
            so the full URL is: http://localhost/backend/<path>
          */}
          {Array.isArray(request.requirements_path) && request.requirements_path.length > 0 ? (
            request.requirements_path.map((path, index) => (
              <a
                key={index}
                href={`http://localhost/backend/${path}`}
                target="_blank"
                rel="noreferrer"
                className="modal-file-row modal-file-row--blue"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                  stroke="#4A90D9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66L9.41 17.41a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
                </svg>
                <span>Requirement {index + 1}</span>
              </a>
            ))
          ) : (
            <p className="modal-info-value">No files uploaded.</p>
          )}
        </div>

        {/* Payment Receipt */}
        <div className="modal-field-group">
          <p className="modal-field-label">Payment Receipt</p>
          {request.payment_receipt_path ? (
            <a
              href={`http://localhost/backend/${request.payment_receipt_path}`}
              target="_blank"
              rel="noreferrer"
              className="modal-file-row modal-file-row--green"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke="#27AE60" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              <span>View Receipt</span>
            </a>
          ) : (
            <p className="modal-info-value">No receipt uploaded.</p>
          )}
        </div>

        {/* Eligibility Checklist */}
        <div className="modal-field-group">
          <p className="modal-field-label">
            Eligibility Checklist <span className="modal-required">*</span>
          </p>
          {CHECKLIST.map((item) => (
            // Clicking anywhere on the row toggles the checkbox
            <div key={item.id} className="modal-checklist-item" onClick={() => toggleCheck(item.id)}>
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

        {/* Discrepancy Notes */}
        <div className="modal-field-group">
          <p className="modal-field-label">Discrepancy Notes</p>
          <textarea
            className="modal-textarea"
            rows="3"
            placeholder="Enter any notes or discrepancies here..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {/* Update Status */}
        <div className="modal-field-group">
          <p className="modal-field-label">Update Status</p>
          {/*
            Status values must match what RequestsController.php allows:
            "approved", "rejected", "for compliance", "for release", "released"
          */}
          <select className="modal-select" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="submitted">Submitted</option>
            <option value="approved">Approved</option>
            <option value="for compliance">For Compliance</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {errorMessage && <p className="modal-error">{errorMessage}</p>}

        {/* Actions */}
        <div className="modal-actions">
          <button className="modal-save-btn" onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
          <button className="modal-cancel-btn" onClick={onClose}>Cancel</button>
        </div>

      </div>
    </div>
  );
}

export default VerificationModal;
