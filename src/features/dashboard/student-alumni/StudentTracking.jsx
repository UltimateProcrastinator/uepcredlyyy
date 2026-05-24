import { useState } from "react";
import api from "../../../assets/api";
import "./StudentTracking.css";

// ── Tracking steps in order ───────────────────────────
// Status values from backend → tracking step labels
// Backend:  "submitted" → "Submitted"
// Backend:  "approved"  → "Under Review" → "Approved"
// Backend:  "for release" → "Ready for Release"
// Backend:  "released"  → "Released"
const STATUS_TO_STEP = {
  "submitted":      "Submitted",
  "for compliance": "Submitted",    // still at step 1, needs action
  "approved":       "Approved",
  "for release":    "Ready for Release",
  "released":       "Released",
  "rejected":       "Submitted",    // show at step 1, badge will show "rejected"
};

// ── Helper: which step index is the current status ───
function getStepIndex(status = "") {
  const mapped = STATUS_TO_STEP[status.toLowerCase()] ?? "Submitted";
  return STEPS.findIndex((step) => step === mapped);
}

// ── Result card shown after tracking ─────────────────
function TrackingResult({ result }) {
  const currentStep = getStepIndex(result.status);
  const isReleased = result.status.toLowerCase() === "released";

  return (
    <div className="tracking-result">

      {/* Document info */}
      <div className="tracking-result-header">
        <p className="tracking-doc-name">
          {result.documentName} <span className="tracking-ref">| {result.referenceNumber}</span>
        </p>
        <span className={`status-badge status-${result.status.toLowerCase().replace(/\s+/g, "-")}`}>
          {result.status}
        </span>
      </div>

      {/* Progress steps */}
      <div className="tracking-steps">
        {STEPS.map((step, index) => {
          const isDone = index <= currentStep;
          return (
            <div key={step} className="tracking-step">

              {/* Connector line (not shown for first step) */}
              {index > 0 && (
                <div className={`tracking-line ${isDone ? "tracking-line--done" : ""}`} />
              )}

              {/* Circle */}
              <div className={`tracking-circle ${isDone ? "tracking-circle--done" : ""}`}>
                {isDone && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                )}
              </div>

              {/* Label */}
              <p className={`tracking-step-label ${isDone ? "tracking-step-label--done" : ""}`}>
                {step}
              </p>

            </div>
          );
        })}
      </div>

      {/* Download button — only active when released */}
      <button
        className={`claim-stub-btn ${isReleased ? "claim-stub-btn--active" : "claim-stub-btn--disabled"}`}
        disabled={!isReleased}
        onClick={() => isReleased && alert("Downloading claim stub...")}
      >
        ⬇ Download Claim Stub
      </button>

    </div>
  );
}

// ── Main component ────────────────────────────────────
function StudentTracking() {
  const [referenceInput, setReferenceInput] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // Sanitize input — strips anything that's not alphanumeric or a dash
  function sanitize(value) {
    return value.replace(/[^a-zA-Z0-9\-]/g, "").toUpperCase();
  }

  // TODO: replace this mock with a real API call later
  // e.g. const data = await fetch(`/api/track/${referenceNumber}`)
  function mockLookup(referenceNumber) {
    const mockData = {
      "TRK-2847": {
        referenceNumber: "TRK-2847",
        documentName: "Transcript of Records (TOR)",
        status: "Approved",
      },
      "TRK-1234": {
        referenceNumber: "TRK-1234",
        documentName: "Certificate of Enrollment",
        status: "Released",
      },
    };
    return mockData[referenceNumber] ?? null;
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

  // GET /requests → fetch all requests and find the matching reference number.
  // We search client-side from the already-loaded list instead of a dedicated endpoint.
  // This works because students/alumni only receive their own requests from the backend.
  const apiResult = await api.requests.getAll();

  if (!apiResult.success) {
    setError("Could not connect to the server. Please try again.");
    setResult(null);
    return;
  }

  // Find the request whose reference_no matches what the user typed
  const found = apiResult.data.find(
    (req) => req.reference_no.toUpperCase() === clean
  );

  if (!found) {
    setError("No request found for that reference number.");
    setResult(null);
    return;
  }

  setError("");
  // Map backend field names to what TrackingResult expects
  setResult({
    referenceNumber: found.reference_no,
    documentName:    found.doc_name,
    status:          found.status,
  });
}
  return (
    <div className="tracking">

      {/* Search bar */}
      <div className="tracking-search">
        <input
          className="tracking-input"
          type="text"
          placeholder="Enter reference number (e.g. TRK-2847)"
          value={referenceInput}
          onChange={(e) => setReferenceInput(sanitize(e.target.value))}
          onKeyDown={(e) => e.key === "Enter" && handleTrack()}
          maxLength={20}   /* prevents unreasonably long input */
        />
        <button className="tracking-btn" onClick={handleTrack}>
          Track
        </button>
      </div>

      {/* Error message */}
      {error && <p className="tracking-error">{error}</p>}

      {/* Result */}
      {result && <TrackingResult result={result} />}

    </div>
  );
}

export default StudentTracking;
