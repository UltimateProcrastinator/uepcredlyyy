// PaymentStep.jsx
// Step 3 — payment summary and receipt upload.
// Now also passes assigned_staff_id to the backend on submit.
//
// Props:
//   document  - selected doc object { id, name, price, ... }
//   details   - from RequestDetailsStep { priority, rushFee, uploadedFiles,
//               assignedStaffId, assignedStaffName }
//   onSubmit  - called with { referenceNo, status } on success
//   onBack    - go back to step 2

import React, { useState, useRef } from "react";
import api from "../../../../assets/api";
import "./PaymentStep.css";

const GCASH_NUMBER = "0912-345-6789";
const GCASH_NAME   = "University of Eastern Philippines - Registrar";

function PaymentStep({ document, details, onSubmit, onBack }) {
  const [paymentProof, setPaymentProof] = useState(null);
  const [previewUrl,   setPreviewUrl]   = useState(null);
  const [error,        setError]        = useState(null);
  const [loading,      setLoading]      = useState(false);
  const fileInputRef = useRef(null);

  const baseFee = document?.price ?? 200;
  const rushFee = details?.rushFee ?? 0;
  const total   = baseFee + rushFee;

  function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPaymentProof(file);
    setError(null);
    setPreviewUrl(file.type.startsWith("image/") ? URL.createObjectURL(file) : null);
    e.target.value = "";
  }

  async function handleSubmit() {
    if (!paymentProof) {
      setError("Please upload your GCash payment receipt.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();

      formData.append("doc_id",   document.id);
      formData.append("priority", details.priority);

      // Requirement files from step 2
      details.uploadedFiles.forEach((file) => {
        formData.append("requirements[]", file);
      });

      // Payment receipt
      formData.append("payment_receipt", paymentProof);

      // FIX: Pass the assigned staff ID chosen in step 2 so the backend
      // can save it to processing_queue.assigned_staff_id immediately
      // instead of leaving it NULL until approval.
      if (details.assignedStaffId) {
        formData.append("assigned_staff_id", details.assignedStaffId);
      }

      const result = await api.requests.create(formData);

      if (result.success) {
        onSubmit?.({
          referenceNo: result.data.reference_no,
          status:      result.data.status,
        });
      } else {
        setError(result.message || "Failed to submit request. Please try again.");
      }

    } catch (err) {
      setError("Could not connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const isImage = paymentProof?.type?.startsWith("image/");

  return (
    <div className="payment-step">

      <div className="payment-header">
        <h2 className="payment-title">Payment Summary</h2>
        <button className="back-btn" onClick={onBack} disabled={loading}>
          Back to Details
        </button>
      </div>

      {/* Summary card */}
      <div className="payment-summary-card">
        <div className="summary-row">
          <span className="summary-label">Document Type:</span>
          <span className="summary-value summary-value--bold">{document?.name}</span>
        </div>
        <div className="summary-row">
          <span className="summary-label">Assigned Staff:</span>
          <span className="summary-value">{details?.assignedStaffName || "—"}</span>
        </div>
        <div className="summary-row">
          <span className="summary-label">Base Fee:</span>
          <span className="summary-value">₱ {baseFee.toFixed(2)}</span>
        </div>
        {rushFee > 0 && (
          <div className="summary-row">
            <span className="summary-label">Rush Fee:</span>
            <span className="summary-value">₱ {rushFee.toFixed(2)}</span>
          </div>
        )}
        <div className="summary-divider" />
        <div className="summary-row summary-row--total">
          <span className="summary-label">Total Amount Due:</span>
          <span className="summary-value summary-value--total">₱ {total.toFixed(2)}</span>
        </div>
      </div>

      {/* Payment method */}
      <div className="form-section">
        <h3 className="section-label">Payment Method</h3>
        <div className="gcash-card">
          <div className="gcash-card-header">
            <span className="gcash-badge">GCASH ONLY</span>
            <span className="gcash-portal-name">UEP - Registrar payment portal</span>
          </div>
          <p className="gcash-instruction">Please send GCash payment to:</p>
          <p className="gcash-number">{GCASH_NUMBER}</p>
          <p className="gcash-name">Account Name: {GCASH_NAME}</p>
        </div>
      </div>

      {/* Receipt upload */}
      <div className="form-section">
        <h3 className="section-label required">
          Upload Payment Proof (GCash Receipt Screenshot)
        </h3>
        <p className="section-hint">
          Please upload a screenshot of your GCash transfer receipt.
        </p>

        <div className={`proof-upload-box ${error ? "has-error" : ""} ${paymentProof ? "has-file" : ""}`}>
          {paymentProof ? (
            <div className="proof-file-row">
              <div className="proof-thumb">
                {isImage && previewUrl ? (
                  <img src={previewUrl} alt="receipt preview" className="proof-thumb-img" />
                ) : (
                  <div className="proof-thumb-generic">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z"
                        stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"
                        stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                )}
              </div>
              <div className="proof-file-info">
                <span className="proof-file-name">{paymentProof.name}</span>
                <span className="proof-file-size">{(paymentProof.size / 1024).toFixed(1)} KB</span>
              </div>
              <button
                className="change-file-btn"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
              >
                Change File
              </button>
            </div>
          ) : (
            <button
              className="upload-proof-btn"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
            >
              Choose File
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf"
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
        </div>
        {error && <p className="field-error">{error}</p>}
      </div>

      <div className="payment-footer">
        <button className="submit-btn" onClick={handleSubmit} disabled={loading}>
          {loading ? "Submitting..." : "Confirm & Submit Request"}
        </button>
      </div>

    </div>
  );
}

export default PaymentStep;
