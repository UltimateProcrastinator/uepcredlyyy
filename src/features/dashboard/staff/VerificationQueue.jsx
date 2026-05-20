import { useState } from "react";
import VerificationModal from "./components/VerificationModal";
import "./VerificationQueue.css";

const COLUMNS = [
  "Reference", "User", "Document",
  "Requirements", "Payment", "Date", "Status", "Action"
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
    id:           1,
    reference:    "TRK-2847",
    user:         "Maria Santos",
    userId:       "2021-67890",
    document:     "Transcript of Records (TOR)",
    requirements: "requirements_2847.pdf",
    payment:      "receipt_2847.pdf",
    date:         "2025-03-15",
    status:       "Pending",
    userType:     "Student",
  },
  {
    id:           2,
    reference:    "TRK-2848",
    user:         "Jose Reyes",
    userId:       "2020-11234",
    document:     "Certificate of Enrollment",
    requirements: "requirements_2848.pdf",
    payment:      "receipt_2848.pdf",
    date:         "2025-03-16",
    status:       "Under Review",
    userType:     "Student",
  },
  {
    id:           3,
    reference:    "TRK-2849",
    user:         "Ana Dela Cruz",
    userId:       "ALM-2019-001",
    document:     "Diploma Copy/Replacement",
    requirements: "requirements_2849.pdf",
    payment:      "receipt_2849.pdf",
    date:         "2025-03-17",
    status:       "Approved",
    userType:     "Alumni",
  },
  {
    id:           4,
    reference:    "TRK-2850",
    user:         "Carlos Mendoza",
    userId:       "2022-55678",
    document:     "Certificate of Good Moral",
    requirements: "requirements_2850.pdf",
    payment:      "receipt_2850.pdf",
    date:         "2025-03-18",
    status:       "Rejected",
    userType:     "Student",
  },
];

function VerificationQueue({ requests = DUMMY_REQUESTS }) {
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
    <div className="verification-queue">

      <div className="vq-toolbar">
        <input
          className="vq-search"
          type="text"
          placeholder="Search by reference or User ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="vq-search-btn">SEARCH</button>
        <select
          className="vq-filter-select"
          value={docFilter}
          onChange={(e) => setDocFilter(e.target.value)}
        >
          {DOCUMENT_TYPES.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      <div className="vq-table-card">
        <div className="table-wrapper">
          <table className="vq-table">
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
                filtered.map((req) => (
                  <tr key={req.id}>
                    <td>{req.reference}</td>
                    <td>{req.user}</td>
                    <td>{req.document}</td>
                    <td>{req.requirements}</td>
                    <td>{req.payment}</td>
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

      {selectedReq && (
        <VerificationModal
          request={selectedReq}
          onClose={() => setSelectedReq(null)}
        />
      )}

    </div>
  );
}

export default VerificationQueue;