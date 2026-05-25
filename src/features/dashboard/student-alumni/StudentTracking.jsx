// StudentTracking.jsx
// Lets students track their document request by reference number.
// Pulls live data from api.requests.getAll() — backend already filters
// to only return the logged-in student's own requests.
//
// Status flow:
//   submitted → approved → for release → released
//
// Special states:
//   for compliance → shown at step 1 with an amber warning (student needs to act)
//   rejected       → shown at step 1 with a red badge

import { useState } from "react";
import api from "../../../assets/api";
import "./StudentTracking.css";

// The four main progress steps shown in the tracker
const STEPS = ["Submitted", "Approved", "Ready for Release", "Released"];

// Maps backend status to which step index is "current"
const STATUS_TO_STEP_INDEX = {
  "submitted":      0,
  "for compliance": 0,
  "rejected":       0,
  "approved":       1,
  "for release":    2,
  "released":       3,
};

function getStepIndex(status = "") {
  return STATUS_TO_STEP_INDEX[status.toLowerCase()] ?? 0;
}

// ---------------------------------------------------------------------------
// CLAIM STUB GENERATOR
// Generates a print-ready popup — same format as Document Releases.
// Active when status is "for release" or "released".
// ---------------------------------------------------------------------------
function generateClaimStub(req) {
  const win = window.open("", "_blank", "width=600,height=800");
  if (!win) {
    alert("Popup was blocked. Please allow popups for this site.");
    return;
  }

  win.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Claim Stub — ${req.referenceNumber}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Arial, sans-serif; background: #fff; color: #1a1a2e; }
        .stub-wrapper { width: 520px; margin: 40px auto; border: 2px solid #00bcd4; border-radius: 12px; overflow: hidden; }
        .stub-header { background: #00bcd4; color: #fff; padding: 20px 24px; text-align: center; }
        .stub-header h1 { font-size: 22px; font-weight: 800; letter-spacing: 1px; }
        .stub-header p  { font-size: 12px; margin-top: 4px; opacity: .85; }
        .stub-body { padding: 28px 32px; }
        .stub-ref  { text-align: center; font-size: 28px; font-weight: 800; color: #00bcd4; letter-spacing: 2px; margin-bottom: 24px; }
        .stub-row  { display: flex; justify-content: space-between; align-items: flex-start; padding: 10px 0; border-bottom: 1px solid #e8eaf0; }
        .stub-row:last-child { border-bottom: none; }
        .stub-label { font-size: 11px; text-transform: uppercase; letter-spacing: .8px; color: #888; font-weight: 600; }
        .stub-value { font-size: 14px; font-weight: 600; color: #1a1a2e; text-align: right; max-width: 60%; }
        .stub-footer { background: #f5f7ff; padding: 14px 24px; text-align: center; font-size: 11px; color: #999; border-top: 1px solid #e8eaf0; }
        .stub-footer strong { color: #00bcd4; }
        @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
      </style>
    </head>
    <body>
      <div class="stub-wrapper">
        <div class="stub-header">
          <h1>UEP CREDLY</h1>
          <p>University of Eastern Philippines — Document Claim Stub</p>
        </div>
        <div class="stub-body">
          <div class="stub-ref">${req.referenceNumber}</div>
          <div class="stub-row">
            <span class="stub-label">Requestee</span>
            <span class="stub-value">${req.requesterName ?? "—"}</span>
          </div>
          <div class="stub-row">
            <span class="stub-label">Document Type</span>
            <span class="stub-value">${req.documentName ?? "—"}</span>
          </div>
          <div class="stub-row">
            <span class="stub-label">Priority</span>
            <span class="stub-value">${req.priority === "rush" ? "Rush" : "Normal"}</span>
          </div>
          <div class="stub-row">
            <span class="stub-label">Assigned Staff</span>
            <span class="stub-value">${req.assignedStaffName ?? "—"}</span>
          </div>
          <div class="stub-row">
            <span class="stub-label">Total Fee</span>
            <span class="stub-value">₱${Number(req.totalFee ?? 0).toFixed(2)}</span>
          </div>
          <div class="stub-row">
            <span class="stub-label">Date</span>
            <span class="stub-value">${new Date().toLocaleDateString("en-PH", {
              year: "numeric", month: "long", day: "numeric"
            })}</span>
          </div>
        </div>
        <div class="stub-footer">
          Present this stub when claiming your document at the Registrar's Office.<br/>
          <strong>UEP Registrar</strong> · University of Eastern Philippines
        </div>
      </div>
      <script>window.onload = () => { window.print(); window.onafterprint = () => window.close(); }<\/script>
    </body>
    </html>
  `);
  win.document.close();
}

// ---------------------------------------------------------------------------
// TRACKING RESULT CARD
// ---------------------------------------------------------------------------
function TrackingResult({ result }) {
  const status       = (result.status || "").toLowerCase();
  const currentStep  = getStepIndex(status);
  const isReleased   = status === "released";
  const isForRelease = status === "for release";
  const isCompliance = status === "for compliance";
  const isRejected   = status === "rejected";

  const canDownloadStub = isForRelease || isReleased;

  return (
    <div className="tracking-result">

      {/* Header row — doc name + reference + status badge */}
      <div className="tracking-result-header">
        <div className="tracking-result-title">
          <p className="tracking-doc-name">{result.documentName}</p>
          <p className="tracking-ref-no">{result.referenceNumber}</p>
        </div>
        <span className={`status-badge status-${status.replace(/\s+/g, "-")}`}>
          {result.status}
        </span>
      </div>

      {/* Detail grid */}
      <div className="tracking-detail-grid">
        <div className="tracking-detail-item">
          <span className="tracking-detail-label">Priority</span>
          <span className="tracking-detail-value">
            {result.priority === "rush" ? "Rush (+₱100)" : "Normal"}
          </span>
        </div>
        <div className="tracking-detail-item">
          <span className="tracking-detail-label">Total Fee</span>
          <span className="tracking-detail-value">
            ₱{Number(result.totalFee ?? 0).toFixed(2)}
          </span>
        </div>
        <div className="tracking-detail-item">
          <span className="tracking-detail-label">Assigned Staff</span>
          <span className="tracking-detail-value">
            {result.assignedStaffName || "Not yet assigned"}
          </span>
        </div>
        <div className="tracking-detail-item">
          <span className="tracking-detail-label">Date Submitted</span>
          <span className="tracking-detail-value">
            {result.createdAt
              ? new Date(result.createdAt).toLocaleDateString("en-PH")
              : "—"}
          </span>
        </div>
        {result.verifiedAt && (
          <div className="tracking-detail-item">
            <span className="tracking-detail-label">Last Updated</span>
            <span className="tracking-detail-value">
              {new Date(result.verifiedAt).toLocaleDateString("en-PH")}
            </span>
          </div>
        )}
      </div>

      {/* For compliance notice — student needs to act */}
      {isCompliance && (
        <div className="tracking-compliance-notice">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="#b45309" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <div>
            <p className="tracking-compliance-title">Action Required — For Compliance</p>
            <p className="tracking-compliance-body">
              Your request requires additional documents or corrections.
              {result.notes && <> Staff notes: <strong>{result.notes}</strong></>}
              {" "}Please visit the Registrar's Office or resubmit the required files.
            </p>
          </div>
        </div>
      )}

      {/* Rejected notice */}
      {isRejected && (
        <div className="tracking-rejected-notice">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="#c62828" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <line x1="15" y1="9" x2="9" y2="15"/>
            <line x1="9"  y1="9" x2="15" y2="15"/>
          </svg>
          <div>
            <p className="tracking-rejected-title">Request Rejected</p>
            {result.notes && (
              <p className="tracking-rejected-body">
                Reason: <strong>{result.notes}</strong>
              </p>
            )}
          </div>
        </div>
      )}

      {/* Staff notes (non-compliance/rejection) */}
      {result.notes && !isCompliance && !isRejected && (
        <div className="tracking-notes">
          <span className="tracking-notes-label">Notes from staff:</span>
          <span className="tracking-notes-value">{result.notes}</span>
        </div>
      )}

      {/* Progress steps */}
      <div className="tracking-steps">
        {STEPS.map((step, index) => {
          const isDone    = index <= currentStep && !isRejected;
          const isCurrent = index === currentStep;

          return (
            <div key={step} className="tracking-step">
              {index > 0 && (
                <div className={`tracking-line ${isDone ? "tracking-line--done" : ""}`} />
              )}
              <div className={`tracking-circle
                ${isDone    ? "tracking-circle--done"    : ""}
                ${isCurrent && isCompliance ? "tracking-circle--warning" : ""}
                ${isCurrent && isRejected   ? "tracking-circle--rejected" : ""}
              `}>
                {isDone && !isCompliance && !isRejected && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="white"
                    strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                )}
                {isCurrent && isCompliance && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="white"
                    strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="8"  x2="12" y2="12"/>
                    <line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                )}
                {isCurrent && isRejected && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="white"
                    strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6"  y1="6" x2="18" y2="18"/>
                  </svg>
                )}
              </div>
              <p className={`tracking-step-label ${isDone ? "tracking-step-label--done" : ""}`}>
                {step}
              </p>
            </div>
          );
        })}
      </div>

      {/* Claim stub button */}
      <button
        className={`claim-stub-btn ${canDownloadStub ? "claim-stub-btn--active" : "claim-stub-btn--disabled"}`}
        disabled={!canDownloadStub}
        onClick={() => canDownloadStub && generateClaimStub(result)}
        title={!canDownloadStub ? "Available once your request is ready for release" : ""}
      >
        ⬇ Download Claim Stub
      </button>

      {canDownloadStub && (
        <p className="tracking-stub-hint">
          Present this stub at the Registrar's Office to claim your document.
        </p>
      )}

    </div>
  );
}

// ---------------------------------------------------------------------------
// MAIN COMPONENT
// ---------------------------------------------------------------------------
function StudentTracking() {
  const [referenceInput, setReferenceInput] = useState("");
  const [result,         setResult]         = useState(null);
  const [error,          setError]          = useState("");
  const [isLoading,      setIsLoading]      = useState(false);

  function sanitize(value) {
    return value.replace(/[^a-zA-Z0-9\-]/g, "").toUpperCase();
  }

  async function handleTrack() {
    const clean = sanitize(referenceInput.trim());

    if (!clean) {
      setError("Please enter a reference number.");
      setResult(null);
      return;
    }
    if (clean.length < 4) {
      setError("Reference number is too short.");
      setResult(null);
      return;
    }

    setIsLoading(true);
    setError("");
    setResult(null);

    const apiResult = await api.requests.getAll();

    if (!apiResult.success) {
      setError("Could not connect to the server. Please try again.");
      setIsLoading(false);
      return;
    }

    const found = (apiResult.data || []).find(
      (req) => (req.reference_no || "").toUpperCase() === clean
    );

    if (!found) {
      setError("No request found for that reference number.");
      setIsLoading(false);
      return;
    }

    // Map backend field names → TrackingResult props
    setResult({
      referenceNumber:   found.reference_no,
      documentName:      found.doc_name,
      status:            found.status,
      priority:          found.priority,
      totalFee:          found.total_fee,
      assignedStaffName: found.assigned_staff_name,
      requesterName:     found.requester_name,
      notes:             found.notes,
      createdAt:         found.created_at,
      verifiedAt:        found.verified_at,
    });

    setIsLoading(false);
  }

  return (
    <div className="tracking">

      <div className="tracking-search">
        <input
          className="tracking-input"
          type="text"
          placeholder="Enter reference number (e.g. REQ-2024-ABC123)"
          value={referenceInput}
          onChange={(e) => setReferenceInput(sanitize(e.target.value))}
          onKeyDown={(e) => e.key === "Enter" && handleTrack()}
          maxLength={20}
        />
        <button className="tracking-btn" onClick={handleTrack} disabled={isLoading}>
          {isLoading ? "Searching..." : "Track"}
        </button>
      </div>

      {error  && <p className="tracking-error">{error}</p>}
      {result && <TrackingResult result={result} />}

    </div>
  );
}

export default StudentTracking;