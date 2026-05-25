// RequestDetailsStep.jsx
// Step 2 of the new request flow.
// Student picks priority, confirms requirements checklist,
// selects an assigned staff member, and uploads requirement files.
//
// Props:
//   document    - selected document object from DocumentSelectStep
//   onProceed   - called with { priority, rushFee, checklist, uploadedFiles, assignedStaffId, assignedStaffName }
//   onChangeType - go back to step 1

import React, { useState, useEffect, useRef } from "react";
import api from "../../../../assets/api";
import "./RequestDetailsStep.css";

const PRIORITY_OPTIONS = [
  { value: "normal", label: "Normal (3-5 working days)", rushFee: 0 },
  { value: "rush",   label: "Rush (1-2 working days)",   rushFee: 100 },
];

const REQUIREMENTS = [
  { id: "university-clearance", label: "University Clearance" },
  { id: "student-id",           label: "Photocopy of Student ID" },
];

// ---------------------------------------------------------------------------
// FILE PREVIEW
// ---------------------------------------------------------------------------
function FilePreview({ file, onRemove }) {
  const [preview, setPreview] = useState(null);
  const isImage = file.type.startsWith("image/");

  React.useEffect(() => {
    if (!isImage) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file, isImage]);

  return (
    <div className="file-preview-item">
      <div className="file-preview-thumb">
        {isImage && preview ? (
          <img src={preview} alt={file.name} className="file-preview-img" />
        ) : (
          <div className="file-preview-generic">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z"
                stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"
                stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        )}
      </div>
      <div className="file-preview-info">
        <span className="file-preview-name">{file.name}</span>
        <span className="file-preview-size">{(file.size / 1024).toFixed(1)} KB</span>
      </div>
      <button className="file-preview-remove" onClick={onRemove} title="Remove">×</button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// MAIN COMPONENT
// ---------------------------------------------------------------------------
function RequestDetailsStep({ document, onProceed, onChangeType }) {
  const [priority,      setPriority]      = useState("normal");
  const [checklist,     setChecklist]     = useState({});
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [errors,        setErrors]        = useState({});

  // Staff selector state
  const [staffList,        setStaffList]        = useState([]);
  const [staffLoading,     setStaffLoading]     = useState(true);
  const [staffError,       setStaffError]       = useState("");
  const [assignedStaffId,  setAssignedStaffId]  = useState("");
  const [assignedStaffName, setAssignedStaffName] = useState("");

  const fileInputRef = useRef(null);

  const selectedPriority = PRIORITY_OPTIONS.find((o) => o.value === priority);

  // Fetch staff list on mount
  useEffect(() => {
    async function loadStaff() {
      const result = await api.users.getStaff();
      if (result.success && result.data) {
        setStaffList(result.data);
      } else {
        setStaffError("Could not load staff list.");
      }
      setStaffLoading(false);
    }
    loadStaff();
  }, []);

  function handleStaffChange(e) {
    const id = e.target.value;
    setAssignedStaffId(id);
    const found = staffList.find((s) => String(s.user_id) === id);
    setAssignedStaffName(found ? found.full_name : "");
    setErrors((prev) => ({ ...prev, staff: null }));
  }

  function toggleCheck(id) {
    setChecklist((prev) => ({ ...prev, [id]: !prev[id] }));
    setErrors((prev) => ({ ...prev, checklist: null }));
  }

  function handleFileChange(e) {
    const files = Array.from(e.target.files);
    setUploadedFiles((prev) => [...prev, ...files]);
    setErrors((prev) => ({ ...prev, files: null }));
    e.target.value = "";
  }

  function removeFile(index) {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function validate() {
    const newErrors = {};
    const allChecked = REQUIREMENTS.every((r) => checklist[r.id]);
    if (!allChecked)            newErrors.checklist = "Please check off all requirements.";
    if (uploadedFiles.length === 0) newErrors.files = "Please upload at least one document.";
    if (!assignedStaffId)       newErrors.staff = "Please select an assigned staff member.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleProceed() {
    if (!validate()) return;
    onProceed?.({
      priority,
      rushFee:          selectedPriority.rushFee,
      checklist,
      uploadedFiles,
      assignedStaffId:  parseInt(assignedStaffId, 10),
      assignedStaffName,
    });
  }

  return (
    <div className="details-step">

      {/* Header */}
      <div className="details-header">
        <h2 className="details-title">Request Details for {document?.name}</h2>
        <button className="change-type-btn" onClick={onChangeType}>Change Type</button>
      </div>

      <div className="details-body">

        {/* Left column */}
        <div className="details-left">

          {/* Priority */}
          <div className="form-group">
            <label className="form-label">Priority Level</label>
            <select
              className="form-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* Assigned Staff */}
          <div className="form-group">
            <label className="form-label required">Assigned Staff</label>
            <p className="form-hint">
              Select the registrar staff member who will process your request.
            </p>
            {staffLoading ? (
              <p className="form-hint">Loading staff...</p>
            ) : staffError ? (
              <p className="field-error">{staffError}</p>
            ) : (
              <select
                className={`form-select ${errors.staff ? "has-error" : ""}`}
                value={assignedStaffId}
                onChange={handleStaffChange}
              >
                <option value="">— Select a Staff Member —</option>
                {staffList.map((staff) => (
                  <option key={staff.user_id} value={staff.user_id}>
                    {staff.full_name}{staff.position ? ` — ${staff.position}` : ""}
                  </option>
                ))}
              </select>
            )}
            {errors.staff && <p className="field-error">{errors.staff}</p>}
          </div>

          <div className="guidelines-box">
            <h4 className="guidelines-title">Request Guidelines</h4>
            <p className="guidelines-text">
              Please select your preferred processing priority. Rush requests will
              incur an additional ₱100.00 fee. Select the staff member responsible
              for your request, check off all items in the checklist, and upload at
              least one supporting document.
            </p>
          </div>

        </div>

        {/* Right column */}
        <div className="details-right">

          {/* Checklist */}
          <div className="form-group">
            <label className="form-label required">Requirements Checklist</label>
            <p className="form-hint">Please ensure you have all requirements ready.</p>
            <div className={`checklist-box ${errors.checklist ? "has-error" : ""}`}>
              {REQUIREMENTS.map((req) => (
                <label key={req.id} className="checklist-item">
                  <input
                    type="checkbox"
                    checked={!!checklist[req.id]}
                    onChange={() => toggleCheck(req.id)}
                    className="checklist-checkbox"
                  />
                  <span className="checklist-label">{req.label}</span>
                </label>
              ))}
            </div>
            {errors.checklist && <p className="field-error">{errors.checklist}</p>}
          </div>

          {/* File Upload */}
          <div className="form-group">
            <label className="form-label required">File Uploads</label>
            <p className="form-hint">Upload proofs or required documents.</p>
            {uploadedFiles.length > 0 && (
              <div className="file-previews">
                {uploadedFiles.map((file, i) => (
                  <FilePreview key={i} file={file} onRemove={() => removeFile(i)} />
                ))}
              </div>
            )}
            <button
              className={`browse-btn ${errors.files ? "has-error" : ""}`}
              onClick={() => fileInputRef.current?.click()}
            >
              Browse Files
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              style={{ display: "none" }}
              onChange={handleFileChange}
            />
            {errors.files && <p className="field-error">{errors.files}</p>}
          </div>

        </div>
      </div>

      {/* Footer */}
      <div className="details-footer">
        <button className="proceed-btn" onClick={handleProceed}>
          Proceed to Payment
        </button>
      </div>

    </div>
  );
}

export default RequestDetailsStep;
