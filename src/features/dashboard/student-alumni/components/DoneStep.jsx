import React from "react";
import "./DoneStep.css";

function DoneStep({ document, submissionResult, onSubmitAnother }) {
  return (
    <div className="done-step">
      <div className="done-icon-wrap">
        <svg className="done-check" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="24" cy="24" r="24" fill="#d1fae5" />
          <path d="M14 24.5L20.5 31L34 18" stroke="#10b981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <h2 className="done-title">Request Submitted Successfully!</h2>

      <p className="done-message">
        Your request for <strong>{document?.name}</strong> has been received.
      </p>

      {/* Show reference number returned by the backend */}
      {submissionResult?.referenceNo && (
        <div className="done-reference">
          <p className="done-reference-label">Your reference number</p>
          <p className="done-reference-no">{submissionResult.referenceNo}</p>
          <p className="done-reference-hint">
            Keep this number — you can use it to track your request status.
          </p>
        </div>
      )}

      <button className="submit-another-btn" onClick={onSubmitAnother}>
        Submit Another Request
      </button>
    </div>
  );
}

export default DoneStep;