import { useEffect, useRef, useState } from "react";
import api from "../../../../assets/api";
import "./RequestDetailsModal.css";

function FileIcon() {
  return (
    <span className="request-file-icon">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    </span>
  );
}

function ReceiptIcon() {
  return (
    <span className="request-file-icon" style={{ background: "#f0fdf4" }}>
      <svg viewBox="0 0 24 24" aria-hidden="true" style={{ stroke: "#059669" }}>
        <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
        <rect x="9" y="3" width="6" height="4" rx="2" />
        <line x1="9" y1="12" x2="15" y2="12" />
        <line x1="9" y1="16" x2="13" y2="16" />
      </svg>
    </span>
  );
}

function RequestDetailsModal({ request, onClose, onUpdated }) {
  const currentUser = api.getUser();
  const isStaff = currentUser?.role === "staff" || currentUser?.role === "admin";

  // canEdit: controls Save/Cancel buttons and notes — staff only
  const canEdit = isStaff;

  // canEditFiles: controls add/remove file buttons — staff, or student/alumni
  // when status is exactly "for compliance"
  const canEditFiles =
    isStaff || request.status?.toLowerCase() === "for compliance";

  const [notes, setNotes] = useState(request.notes || "");
  const [status, setStatus] = useState(request.status || "submitted");
  const [requirements, setRequirements] = useState([]);
  const [receipt, setReceipt] = useState(null);
  const [newRequirementFiles, setNewRequirementFiles] = useState([]);
  const [newReceiptFile, setNewReceiptFile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const reqInputRef = useRef(null);
  const receiptInputRef = useRef(null);

  useEffect(() => {
    let parsed = request.requirements_path || [];
    if (typeof parsed === "string") {
      try {
        parsed = JSON.parse(parsed);
      } catch {
        parsed = [];
      }
    }
    setRequirements(parsed);
    setReceipt(request.payment_receipt_path || null);
  }, [request]);

  function removeRequirement(i) {
    setRequirements((prev) => prev.filter((_, idx) => idx !== i));
  }

  function removeNewRequirement(i) {
    setNewRequirementFiles((prev) => prev.filter((_, idx) => idx !== i));
  }

  function handleAddRequirements(e) {
    const picked = Array.from(e.target.files);
    setNewRequirementFiles((prev) => [...prev, ...picked]);
    e.target.value = "";
  }

  function handleNewReceipt(e) {
    setNewReceiptFile(e.target.files[0] || null);
    e.target.value = "";
  }

  async function handleSave() {
    setIsSaving(true);
    setErrorMessage("");

    try {
      const formData = new FormData();

      // Always send status so backend validation passes
      formData.append("status", status);

      // Notes are staff-only
      if (isStaff) {
        formData.append("notes", notes);
      }

      formData.append("existing_requirements", JSON.stringify(requirements));
      formData.append("existing_receipt", receipt || "");

      newRequirementFiles.forEach((file) => {
        formData.append("new_requirements[]", file);
      });

      if (newReceiptFile) {
        formData.append("new_receipt", newReceiptFile);
      }

      const result = await api.requests.updateStatus(request.request_id, formData);

      if (result.success) {
        const updated = result.data ?? {};
        onUpdated({
          ...request,
          status:               updated.status               ?? status,
          notes:                updated.notes                ?? notes,
          requirements_path:    updated.requirements_path    ?? requirements,
          payment_receipt_path: updated.payment_receipt_path ?? receipt,
        });
        onClose();
      } else {
        setErrorMessage(result.message || "Failed to update request.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Something went wrong. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="request-modal-overlay" onClick={onClose}>
      <div className="request-modal-card" onClick={(e) => e.stopPropagation()}>

        {/* HEADER */}
        <div className="request-modal-header">
          <div>
            <h2 className="request-modal-title">Request Details</h2>
            <p className="request-modal-reference">{request.reference_no}</p>
          </div>
          <button className="request-modal-close" onClick={onClose}>✕</button>
        </div>

        {/* INFO GRID */}
        <div className="request-modal-grid">
          <div>
            <p className="request-label">Document</p>
            <p className="request-value">{request.doc_name}</p>
          </div>
          <div>
            <p className="request-label">Date Submitted</p>
            <p className="request-value">
              {new Date(request.created_at).toLocaleDateString()}
            </p>
          </div>
          <div>
            <p className="request-label">Status</p>
            <span
              className={`status-badge status-${status
                .toLowerCase()
                .replace(/\s+/g, "-")}`}
            >
              {status}
            </span>
          </div>
        </div>

        {/* REQUIREMENT FILES */}
        <div className="request-section">
          <h3 className="request-section-title">Requirement Files</h3>
          <div className="request-files">

            {requirements.map((path, i) => (
              <div key={`existing-${i}`} className="request-file-row">
                <FileIcon />
                <div className="request-file-info">
                  <div className="request-file-name">
                    {path.split("/").pop() || `File ${i + 1}`}
                  </div>
                </div>
                <div className="request-file-actions">
                  <a
                    href={`http://localhost/backend/${path}`}
                    target="_blank"
                    rel="noreferrer"
                    className="request-file-view"
                  >
                    View
                  </a>
                  {canEditFiles && (
                    <button
                      className="remove-file-btn"
                      onClick={() => removeRequirement(i)}
                      aria-label="Remove file"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            ))}

            {newRequirementFiles.map((file, i) => (
              <div key={`new-${i}`} className="request-file-row">
                <FileIcon />
                <div className="request-file-info">
                  <div className="request-file-name">{file.name}</div>
                  <div className="request-file-size">
                    {(file.size / 1024).toFixed(0)} KB
                  </div>
                </div>
                {canEditFiles && (
                  <div className="request-file-actions">
                    <button
                      className="remove-file-btn"
                      onClick={() => removeNewRequirement(i)}
                      aria-label="Remove file"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            ))}

            {requirements.length === 0 && newRequirementFiles.length === 0 && (
              <p className="empty-text">No files uploaded.</p>
            )}

            {canEditFiles && (
              <label className="add-file-label">
                <span className="add-file-icon">＋</span>
                Add file
                <input
                  type="file"
                  multiple
                  ref={reqInputRef}
                  onChange={handleAddRequirements}
                />
              </label>
            )}
          </div>
        </div>

        {/* PAYMENT RECEIPT */}
        <div className="request-section">
          <h3 className="request-section-title">Payment Receipt</h3>
          <div className="request-files">

            {receipt && (
              <div className="request-file-row">
                <ReceiptIcon />
                <div className="request-file-info">
                  <div className="request-file-name">
                    {receipt.split("/").pop() || "Receipt"}
                  </div>
                </div>
                <div className="request-file-actions">
                  <a
                    href={`http://localhost/backend/${receipt}`}
                    target="_blank"
                    rel="noreferrer"
                    className="request-file-view receipt-view"
                  >
                    View
                  </a>
                  {canEditFiles && (
                    <button
                      className="remove-file-btn"
                      onClick={() => setReceipt(null)}
                      aria-label="Remove receipt"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            )}

            {newReceiptFile && (
              <div className="request-file-row">
                <ReceiptIcon />
                <div className="request-file-info">
                  <div className="request-file-name">{newReceiptFile.name}</div>
                  <div className="request-file-size">
                    {(newReceiptFile.size / 1024).toFixed(0)} KB
                  </div>
                </div>
                {canEditFiles && (
                  <div className="request-file-actions">
                    <button
                      className="remove-file-btn"
                      onClick={() => setNewReceiptFile(null)}
                      aria-label="Remove receipt"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            )}

            {!receipt && !newReceiptFile && (
              <p className="empty-text">No receipt uploaded.</p>
            )}

            {canEditFiles && !receipt && !newReceiptFile && (
              <label className="add-file-label">
                <span className="add-file-icon">＋</span>
                Upload receipt
                <input
                  type="file"
                  ref={receiptInputRef}
                  onChange={handleNewReceipt}
                />
              </label>
            )}
          </div>
        </div>

         {/* NOTES */}
        <div className="request-section">

          <h3 className="request-section-title">
            {isStaff
              ? "Notes"
              : "Staff Notes"}
          </h3>

          <textarea
            className="request-notes"

            value={notes}

            onChange={
              isStaff
                ? (e) =>
                    setNotes(e.target.value)
                : undefined
            }

            disabled={!isStaff}

            placeholder={
              isStaff
                ? "Enter notes or compliance details..."
                : notes
                ? ""
                : "No notes from staff yet."
            }
          />

        </div>

        {errorMessage && <p className="request-error">{errorMessage}</p>}

        {/* ACTIONS
            Save/Cancel — staff only (canEdit)
            For compliance students — file controls appear above but no Save button;
            we give them a dedicated Save just for file uploads */}
        <div className="request-modal-actions">
          {canEdit ? (
            <>
              <button
                className="request-save-btn"
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
              <button className="request-cancel-btn" onClick={onClose}>
                Cancel
              </button>
            </>
          ) : canEditFiles ? (
            <>
              <button
                className="request-save-btn"
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? "Saving..." : "Submit Files"}
              </button>
              <button className="request-cancel-btn" onClick={onClose}>
                Cancel
              </button>
            </>
          ) : (
            <button
              className="request-cancel-btn"
              style={{ flex: 1 }}
              onClick={onClose}
            >
              Close
            </button>
          )}
        </div>

      </div>
    </div>
  );
}

export default RequestDetailsModal;