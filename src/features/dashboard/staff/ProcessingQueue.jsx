// ProcessingQueue.jsx
// Shows all approved requests that are now being processed by staff.
// Staff can search, filter, and open a request to update its status.
//
// Data flow:
//   1. On load, fetch ALL requests from the backend via api.js (useEffect)
//   2. Filter client-side to show only "approved" and "for release" requests
//   3. Further filter as staff types or changes the dropdown
//   4. Clicking "View" opens ProcessingModal
//   5. After saving, update just that row in state (no re-fetch needed)

import { useState, useEffect } from "react";
import api from "../../../assets/api";
import ProcessingModal from "./components/ProcessingModal";
import "./ProcessingQueue.css";

const COLUMNS = [
  "No.", "Reference", "User", "Document",
  "Assigned Staff", "Date", "Status", "Action",
];

const DOCUMENT_TYPES = [
  "All Document Types",
  "Transcript of Records (TOR)",
  "Diploma Copy/Replacement",
  "Certificate of Good Moral",
  "Certificate of Enrollment",
];

function ProcessingQueue() {
  const [requests,    setRequests]    = useState([]);
  const [search,      setSearch]      = useState("");
  const [docFilter,   setDocFilter]   = useState("All Document Types");
  const [selectedReq, setSelectedReq] = useState(null);
  const [isLoading,   setIsLoading]   = useState(true);

  // --- FETCH ON FIRST LOAD ---
  // GET /requests → staff receives ALL requests from the backend.
  // We then filter client-side to show only "approved" and "for release" ones,
  // since those are the ones currently being processed.
  useEffect(() => {
    async function loadRequests() {
      const result = await api.requests.getAll();

      if (result.success && result.data) {
        // Show requests that have been approved or are ready for release
        const inProcessing = result.data.filter(r =>
          ["approved", "for release"].includes(r.status)
        );
        setRequests(inProcessing);
      } else {
        console.error("Failed to load processing queue:", result.message);
      }

      setIsLoading(false);
    }

    loadRequests();
  }, []); // Empty [] = only runs once on first load

  // --- LOCAL FILTER ---
  // Runs on every render as search or docFilter changes
  const filtered = requests.filter((req) => {
    const matchesSearch =
      req.reference_no.toLowerCase().includes(search.toLowerCase()) ||
      req.requester_name?.toLowerCase().includes(search.toLowerCase());
    const matchesDoc =
      docFilter === "All Document Types" || req.doc_name === docFilter;
    return matchesSearch && matchesDoc;
  });

  // --- AFTER MODAL SAVES ---
  // Update just the changed row in state so the table refreshes immediately
  function handleSave(updatedRequest) {
    setRequests((prev) =>
      prev.map((req) =>
        req.request_id === updatedRequest.request_id ? updatedRequest : req
      )
    );
    setSelectedReq(null);
  }

  return (
    <div className="processing-queue">

      {/* Toolbar */}
      <div className="pq-toolbar">
        <input
          className="pq-search"
          type="text"
          placeholder="Search by reference or name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="pq-search-btn">SEARCH</button>
        <select
          className="pq-filter-select"
          value={docFilter}
          onChange={(e) => setDocFilter(e.target.value)}
        >
          {DOCUMENT_TYPES.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="pq-table-card">
        <div className="table-wrapper">
          <table className="pq-table">
            <thead>
              <tr>{COLUMNS.map((col) => <th key={col}>{col}</th>)}</tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={COLUMNS.length} className="table-empty">Loading requests...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={COLUMNS.length} className="table-empty">No requests found.</td></tr>
              ) : (
                filtered.map((req, index) => (
                  <tr key={req.request_id}>
                    <td>{index + 1}</td>
                    <td>{req.reference_no}</td>
                    <td>{req.requester_name}</td>
                    <td>{req.doc_name}</td>
                    {/* verified_by_name is the staff member who approved it */}
                    <td>{req.verified_by_name || "Unassigned"}</td>
                    <td>{new Date(req.created_at).toLocaleDateString()}</td>
                    <td>
                      <span className={`status-badge status-${req.status.toLowerCase().replace(/\s+/g, "-")}`}>
                        {req.status}
                      </span>
                    </td>
                    <td>
                      <button className="action-btn" onClick={() => setSelectedReq(req)}>View</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedReq && (
        <ProcessingModal
          request={selectedReq}
          onClose={() => setSelectedReq(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

export default ProcessingQueue;
