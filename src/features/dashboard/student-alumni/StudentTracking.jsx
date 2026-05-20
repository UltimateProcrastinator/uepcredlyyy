import { useState } from "react";
import "./StudentTracking.css";

// ── Tracking steps in order ───────────────────────────
const STEPS = ["Submitted", "Under Review", "Approved", "Ready for Release", "Released"];

// ── Helper: which step index is the current status ───
function getStepIndex(status = "") {
  return STEPS.findIndex(
    (step) => step.toLowerCase() === status.toLowerCase()
  );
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

  function handleTrack() {
    const clean = sanitize(referenceInput.trim());

    // Basic validation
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

    const found = mockLookup(clean);
    if (!found) {
      setError("No request found for that reference number.");
      setResult(null);
      return;
    }

    setError("");
    setResult(found);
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
