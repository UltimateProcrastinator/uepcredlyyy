import { useState } from "react";
import ProcessingModal from "./components/ProcessingModal";
import "./ProcessingQueue.css";

const COLUMNS = [
  "No.", "Reference", "User", "Document",
  "Assigned Staff", "Date", "Status", "Action"
];

const DOCUMENT_TYPES = [
  "All Document Types",
  "Transcript of Records (TOR)",
  "Diploma Copy/Replacement",
  "Certificate of Good Moral",
  "Certificate of Enrollment",
];

// Dummy data — replace with real API data later
const DUMMY_REQUESTS = [
  {
    id:            1,
    reference:     "TRK-3001",
    user:          "Ana Cruz",
    userId:        "2021-67890",
    document:      "Certificate of Good Moral",
    assignedStaff: "Staff A",
    date:          "2025-03-15",
    status:        "Processing",
    userType:      "Student",
  },
  {
    id:            2,
    reference:     "TRK-3002",
    user:          "Mario Reyes",
    userId:        "2020-11234",
    document:      "Transcript of Records (TOR)",
    assignedStaff: "Staff B",
    date:          "2025-03-16",
    status:        "Processing",
    userType:      "Student",
  },
  {
    id:            3,
    reference:     "TRK-3003",
    user:          "Liza Santos",
    userId:        "ALM-2019-001",
    document:      "Diploma Copy/Replacement",
    assignedStaff: "Staff A",
    date:          "2025-03-17",
    status:        "Ready for Release",
    userType:      "Alumni",
  },
  {
    id:            4,
    reference:     "TRK-3004",
    user:          "Pedro Dela Cruz",
    userId:        "2022-55678",
    document:      "Certificate of Enrollment",
    assignedStaff: "Staff C",
    date:          "2025-03-18",
    status:        "Processing",
    userType:      "Student",
  },
];

function ProcessingQueue({ requests = DUMMY_REQUESTS }) {
  const [search,      setSearch]      = useState("");
  const [docFilter,   setDocFilter]   = useState("All Document Types");
  const [selectedReq, setSelectedReq] = useState(null);

  const filtered = requests.filter((req) => {
    const matchesSearch =
      req.reference.toLowerCase().includes(search.toLowerCase()) ||
      req.userId.toLowerCase().includes(search.toLowerCase());
    const matchesDoc =
      docFilter === "All Document Types" || req.document === docFilter;
    return matchesSearch && matchesDoc;
  });

  return (
    <div className="processing-queue">

      {/* ── Toolbar ──────────────────────────────── */}
      <div className="pq-toolbar">
        <input
          className="pq-search"
          type="text"
          placeholder="Search by reference or User ID..."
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

      {/* ── Table ────────────────────────────────── */}
      <div className="pq-table-card">
        <div className="table-wrapper">
          <table className="pq-table">
            <thead>
              <tr>{COLUMNS.map((col) => <th key={col}>{col}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={COLUMNS.length} className="table-empty">
                    No requests found.
                  </td>
                </tr>
              ) : (
                filtered.map((req, index) => (
                  <tr key={req.id}>
                    <td>{index + 1}</td>
                    <td>{req.reference}</td>
                    <td>{req.user}</td>
                    <td>{req.document}</td>
                    <td>{req.assignedStaff}</td>
                    <td>{req.date}</td>
                    <td>
                      <span className={`status-badge status-${req.status.toLowerCase().replace(/\s+/g, "-")}`}>
                        {req.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="action-btn"
                        onClick={() => setSelectedReq(req)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Modal ────────────────────────────────── */}
      {selectedReq && (
        <ProcessingModal
          request={selectedReq}
          onClose={() => setSelectedReq(null)}
        />
      )}

    </div>
  );
}

export default ProcessingQueue;