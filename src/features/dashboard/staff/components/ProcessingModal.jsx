// ProcessingModal.jsx
// Pop-up for staff to update the processing status of a document request.
// Simpler than VerificationModal: just a status dropdown + remarks field.
//
// Props:
//   request - the selected row from ProcessingQueue (uses backend field names)
//   onClose - closes the modal without saving
//   onSave  - called after a successful save with the updated request

import { useState } from "react";
import api from "../../../../assets/api";
import "./ProcessingModal.css";

function ProcessingModal({ request, onClose, onSave }) {
  // Start the dropdown at the request's current status
  const [status,       setStatus]       = useState(request.status);
  const [remarks,      setRemarks]      = useState(request.notes || "");
  const [isSaving,     setIsSaving]     = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Send the status update to the backend via api.js
  async function handleUpdate() {
    setIsSaving(true);
    setErrorMessage("");

    // FIX: Previously this sent a plain JSON object, which bypassed
    // parsePutFormData() entirely — so existing_requirements and
    // existing_receipt were never read, and the backend overwrote both
    // DB columns with [] and null on every status change.
    //
    // Now we send FormData (multipart) so parsePutFormData() can read
    // the existing file paths and keep them intact in the database.
    const formData = new FormData();
    formData.append("status",  status);
    formData.append("notes",   remarks);

    // Pass existing file paths back so the backend keeps them.
    // We never upload new files from this modal, so these are always
    // just the paths that were already saved when the request was created.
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
      formData  // FormData → api.js sends as multipart, backend parses correctly
    );

    if (result.success) {
      // Pass the updated request back to ProcessingQueue to refresh that row
      onSave({ ...request, status, notes: remarks });
    } else {
      setErrorMessage(result.message || "Failed to update. Please try again.");
    }

    setIsSaving(false);
  }

  return (
    <div className="pm-overlay" onClick={onClose}>
      <div className="pm-card" onClick={(e) => e.stopPropagation()}>

        <h2 className="pm-title">Update Processing Status</h2>

        {/* Summary of the request being updated */}
        <div className="pm-summary">
          <p className="pm-summary-ref">
            {/* Backend field names: reference_no, requester_name */}
            <span className="pm-summary-ref-id">{request.reference_no}</span>
            {" — "}{request.requester_name}
          </p>
          <p className="pm-summary-doc">
            {/* Backend field name: doc_name */}
            {request.doc_name} | Current: {request.status}
          </p>
        </div>

        {/* Status dropdown */}
        <div className="pm-field-group">
          <p className="pm-field-label">Update Status</p>
          {/*
            Status values must match what RequestsController.php allows:
            "approved", "for release", "released", "rejected"
          */}
          <select className="pm-select" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="approved">Approved</option>
            <option value="for release">For Release</option>
            <option value="released">Released</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {/* Remarks */}
        <div className="pm-field-group">
          <p className="pm-field-label">Remarks</p>
          <textarea
            className="pm-textarea"
            rows="3"
            placeholder="Enter any remarks about this update..."
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
          />
        </div>

        {errorMessage && <p className="pm-error">{errorMessage}</p>}

        <div className="pm-actions">
          <button className="pm-update-btn" onClick={handleUpdate} disabled={isSaving}>
            {isSaving ? "Updating..." : "Update"}
          </button>
          <button className="pm-cancel-btn" onClick={onClose}>Cancel</button>
        </div>

      </div>
    </div>
  );
}

export default ProcessingModal;
