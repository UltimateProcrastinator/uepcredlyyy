// DocumentReleases.jsx
// Lets staff select a "for release" request and generate a downloadable
// claim stub PDF for the student to present when claiming their document.
//
// Claim stub contents:
//   - School name / system name
//   - Reference number
//   - Requester name + user ID
//   - Document type
//   - Date issued
//   - Assigned staff name
//
// The PDF is generated entirely client-side using the browser's print API
// (no extra library needed). A hidden div is styled, then window.print()
// is called with a print-only stylesheet to export just that div.

import { useState, useEffect, useRef } from "react";
import api from "../../../assets/api";
import "./DocumentReleases.css";

function DocumentReleases() {
  const [requests,       setRequests]       = useState([]);
  const [selectedId,     setSelectedId]     = useState("");
  const [selectedReq,    setSelectedReq]    = useState(null);
  const [isLoading,      setIsLoading]      = useState(true);
  const [isGenerating,   setIsGenerating]   = useState(false);
  const [stubGenerated,  setStubGenerated]  = useState(false);
  const stubRef = useRef(null);

  // Load all "for release" requests on mount
  useEffect(() => {
    async function load() {
      const result = await api.requests.getAll();
      if (result.success && result.data) {
        const forRelease = result.data.filter(
          (r) => r.status?.toLowerCase() === "for release"
        );
        setRequests(forRelease);
      }
      setIsLoading(false);
    }
    load();
  }, []);

  // When dropdown changes, find the full request object
  function handleSelect(e) {
    const id = parseInt(e.target.value, 10);
    setSelectedId(e.target.value);
    setStubGenerated(false);
    if (!id) {
      setSelectedReq(null);
      return;
    }
    const found = requests.find((r) => r.request_id === id);
    setSelectedReq(found || null);
  }

  // Generate and trigger browser print/save as PDF
  function handleGenerate() {
    if (!selectedReq) return;
    setIsGenerating(true);

    // Small delay so React can re-render the stub before print fires
    setTimeout(() => {
      const stubEl = stubRef.current;
      if (!stubEl) { setIsGenerating(false); return; }

      const printWindow = window.open("", "_blank", "width=600,height=800");
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Claim Stub — ${selectedReq.reference_no}</title>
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
            @media print {
              body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
          </style>
        </head>
        <body>
          <div class="stub-wrapper">
            <div class="stub-header">
              <h1>UEP CREDLY</h1>
              <p>University of Eastern Philippines — Document Claim Stub</p>
            </div>
            <div class="stub-body">
              <div class="stub-ref">${selectedReq.reference_no}</div>
              <div class="stub-row">
                <span class="stub-label">Requestee</span>
                <span class="stub-value">${selectedReq.requester_name ?? "—"}</span>
              </div>
              <div class="stub-row">
                <span class="stub-label">User ID</span>
                <span class="stub-value">${selectedReq.requester_user_id ?? "—"}</span>
              </div>
              <div class="stub-row">
                <span class="stub-label">Document Type</span>
                <span class="stub-value">${selectedReq.doc_name ?? "—"}</span>
              </div>
              <div class="stub-row">
                <span class="stub-label">Priority</span>
                <span class="stub-value">${selectedReq.priority === "rush" ? "Rush" : "Normal"}</span>
              </div>
              <div class="stub-row">
                <span class="stub-label">Assigned Staff</span>
                <span class="stub-value">${selectedReq.assigned_staff_name ?? "Unassigned"}</span>
              </div>
              <div class="stub-row">
                <span class="stub-label">Date Issued</span>
                <span class="stub-value">${new Date().toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" })}</span>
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
      printWindow.document.close();
      setStubGenerated(true);
      setIsGenerating(false);
    }, 100);
  }

  return (
    <div className="dr-page">
      <div className="dr-card">

        <div className="dr-card-header">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
            stroke="#00bcd4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="12" y1="18" x2="12" y2="12"/>
            <line x1="9"  y1="15" x2="15" y2="15"/>
          </svg>
          <h2>Document Claim Stub Generator</h2>
        </div>

        <p className="dr-subtitle">
          Select a request that is ready for release to generate and download its claim stub.
        </p>

        {/* Request selector */}
        <div className="dr-field-group">
          <label className="dr-label">Select Request</label>
          {isLoading ? (
            <p className="dr-loading">Loading requests...</p>
          ) : (
            <select className="dr-select" value={selectedId} onChange={handleSelect}>
              <option value="">— Select a Request —</option>
              {requests.length === 0 ? (
                <option disabled>No requests ready for release</option>
              ) : (
                requests.map((r) => (
                  <option key={r.request_id} value={r.request_id}>
                    {r.reference_no} — {r.requester_name} ({r.doc_name})
                  </option>
                ))
              )}
            </select>
          )}
        </div>

        {/* Stub preview */}
        {selectedReq && (
          <div className="dr-preview" ref={stubRef}>
            <div className="dr-preview-header">
              <span className="dr-preview-school">UEP CREDLY</span>
              <span className="dr-preview-subtitle">Document Claim Stub</span>
            </div>

            <div className="dr-preview-ref">{selectedReq.reference_no}</div>

            <div className="dr-preview-grid">
              <div className="dr-preview-row">
                <span className="dr-preview-label">Requestee</span>
                <span className="dr-preview-value">{selectedReq.requester_name ?? "—"}</span>
              </div>
              <div className="dr-preview-row">
                <span className="dr-preview-label">User ID</span>
                <span className="dr-preview-value">{selectedReq.requester_user_id ?? "—"}</span>
              </div>
              <div className="dr-preview-row">
                <span className="dr-preview-label">Document Type</span>
                <span className="dr-preview-value">{selectedReq.doc_name ?? "—"}</span>
              </div>
              <div className="dr-preview-row">
                <span className="dr-preview-label">Priority</span>
                <span className="dr-preview-value">
                  {selectedReq.priority === "rush" ? "Rush" : "Normal"}
                </span>
              </div>
              <div className="dr-preview-row">
                <span className="dr-preview-label">Assigned Staff</span>
                <span className="dr-preview-value">
                  {selectedReq.assigned_staff_name ?? "Unassigned"}
                </span>
              </div>
              <div className="dr-preview-row">
                <span className="dr-preview-label">Date Issued</span>
                <span className="dr-preview-value">
                  {new Date().toLocaleDateString("en-PH", {
                    year: "numeric", month: "long", day: "numeric"
                  })}
                </span>
              </div>
            </div>

            <div className="dr-preview-footer">
              Present this stub when claiming your document at the Registrar's Office.
            </div>
          </div>
        )}

        {/* QR placeholder shown when nothing selected */}
        {!selectedReq && !isLoading && (
          <div className="dr-qr-placeholder">
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none"
              stroke="#00bcd4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/>
              <line x1="14" y1="14" x2="14" y2="14"/><line x1="17" y1="14" x2="17" y2="14"/>
              <line x1="20" y1="14" x2="20" y2="14"/><line x1="14" y1="17" x2="14" y2="17"/>
              <line x1="17" y1="17" x2="17" y2="17"/><line x1="20" y1="17" x2="20" y2="17"/>
              <line x1="14" y1="20" x2="14" y2="20"/><line x1="17" y1="20" x2="17" y2="20"/>
              <line x1="20" y1="20" x2="20" y2="20"/>
            </svg>
            <p>Claim stub preview will appear after selecting a request</p>
          </div>
        )}

        {/* Generate button */}
        <button
          className={`dr-generate-btn ${!selectedReq ? "dr-generate-btn--disabled" : ""} ${stubGenerated ? "dr-generate-btn--done" : ""}`}
          onClick={handleGenerate}
          disabled={!selectedReq || isGenerating}
        >
          {isGenerating
            ? "Preparing..."
            : stubGenerated
            ? "✓ Download Again"
            : "Generate & Download Claim Stub"}
        </button>

      </div>
    </div>
  );
}

export default DocumentReleases;
