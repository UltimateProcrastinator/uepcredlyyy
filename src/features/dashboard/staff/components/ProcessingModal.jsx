// ProcessingModal.jsx
// Pop-up for staff to update the processing status of a document request.
//
// Two soft nudges toward generating a claim stub before releasing:
//   1. The "released" option in the dropdown is greyed out until the staff
//      has generated a claim stub from Document Releases for this request.
//      Since we can't know server-side if a stub was generated (no DB tracking
//      yet), we track it in sessionStorage keyed by request_id so it persists
//      if the modal is closed and reopened in the same session.
//   2. A small info note appears when "for release" or "released" is selected
//      reminding staff to generate the stub first from Document Releases.

import { useState } from "react";
import api from "../../../../assets/api";
import "./ProcessingModal.css";

// sessionStorage key — tracks which request IDs have had stubs generated
// this browser session. Format: "stub_generated_<request_id>"
function getStubKey(requestId) {
  return `stub_generated_${requestId}`;
}

function wasStubGenerated(requestId) {
  return sessionStorage.getItem(getStubKey(requestId)) === "true";
}

function ProcessingModal({ request, onClose, onSave }) {
  const [status,       setStatus]       = useState(request.status);
  const [remarks,      setRemarks]      = useState(request.notes || "");
  const [isSaving,     setIsSaving]     = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Check if a stub has been generated for this request this session
  const [stubGenerated, setStubGenerated] = useState(
    wasStubGenerated(request.request_id)
  );

  const showStubNote =
    status === "for release" || status === "released";

  async function handleUpdate() {
    setIsSaving(true);
    setErrorMessage("");

    const formData = new FormData();
    formData.append("status", status);
    formData.append("notes",  remarks);
    formData.append(
      "existing_requirements",
      JSON.stringify(
        Array.isArray(request.requirements_path)
          ? request.requirements_path
          : []
      )
    );
    formData.append("existing_receipt", request.payment_receipt_path ?? "");

    const result = await api.requests.updateStatus(request.request_id, formData);

    if (result.success) {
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

        <div className="pm-summary">
          <p className="pm-summary-ref">
            <span className="pm-summary-ref-id">{request.reference_no}</span>
            {" — "}{request.requester_name}
          </p>
          <p className="pm-summary-doc">
            {request.doc_name} | Current: {request.status}
          </p>
        </div>

        <div className="pm-field-group">
          <p className="pm-field-label">Update Status</p>
          <select
            className="pm-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="approved">Approved</option>
            <option value="for release">For Release</option>
            {/* "released" is greyed out until a stub has been generated
                for this request in Document Releases this session.
                The option is still selectable so staff aren't hard-blocked,
                but the visual cue makes the expectation clear. */}
            <option
              value="released"
              className={!stubGenerated ? "pm-option--dimmed" : ""}
              style={{ color: !stubGenerated ? "#aaa" : undefined }}
            >
              Released{!stubGenerated ? " (generate stub first)" : ""}
            </option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {/* Soft nudge note — shown when for release or released is selected */}
        {showStubNote && (
          <div className={`pm-stub-note ${stubGenerated ? "pm-stub-note--done" : ""}`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke={stubGenerated ? "#059669" : "#b45309"}
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/>
              {stubGenerated
                ? <polyline points="9 12 12 15 16 10"/>
                : <><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></>
              }
            </svg>
            <p>
              {stubGenerated
                ? "Claim stub already generated for this request."
                : <>
                    Please generate the claim stub from{" "}
                    <strong>Document Releases</strong> before marking
                    this request as released.
                  </>
              }
            </p>
          </div>
        )}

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
          <button
            className="pm-update-btn"
            onClick={handleUpdate}
            disabled={isSaving}
          >
            {isSaving ? "Updating..." : "Update"}
          </button>
          <button className="pm-cancel-btn" onClick={onClose}>Cancel</button>
        </div>

      </div>
    </div>
  );
}

export default ProcessingModal;
