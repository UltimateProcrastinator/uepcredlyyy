// VerificationQueue.jsx
// Shows all requests that are still under verification.
// Any request BELOW "approved" stays here:
//
// INCLUDED:
//   - submitted
//   - for compliance
//   - rejected
//
// EXCLUDED:
//   - approved
//   - for release
//   - released

import { useState, useEffect } from "react";
import api from "../../../assets/api";
import VerificationModal from "./components/VerificationModal";
import "./VerificationQueue.css";

const COLUMNS = [
  "Reference",
  "User",
  "Document",
  "Requirements",
  "Payment",
  "Notes",
  "Date",
  "Status",
  "Action",
];

const DOCUMENT_TYPES = [
  "All Document Types",
  "Transcript of Records (TOR)",
  "Diploma Copy/Replacement",
  "Certificate of Good Moral",
  "Certificate of Enrollment",
];

function VerificationQueue() {

  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState("");
  const [docFilter, setDocFilter] = useState("All Document Types");
  const [selectedReq, setSelectedReq] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // ---------------------------------------------------------------------------
  // LOAD REQUESTS
  // ---------------------------------------------------------------------------
  useEffect(() => {

    async function loadRequests() {

      const result = await api.requests.getAll();

      if (result.success && result.data) {

        // Keep requests that are still under verification
        const verificationStatuses = [
          "submitted",
          "for compliance",
          "rejected",
        ];

        const pending = result.data.filter((r) =>
          verificationStatuses.includes(
            (r.status || "").toLowerCase()
          )
        );

        setRequests(pending);

      } else {

        console.error(
          "Failed to load verification queue:",
          result.message
        );

      }

      setIsLoading(false);
    }

    loadRequests();

  }, []);

  // ---------------------------------------------------------------------------
  // FILTERS
  // ---------------------------------------------------------------------------
  const filtered = requests.filter((req) => {

    // FIX:
    // Some rows use requester_name
    // others may use full_name or name
    const requesterName =
      req.requester_name ||
      req.full_name ||
      req.name ||
      "Unknown User";

    const reference =
      req.reference_no || "";

    const matchesSearch =
      reference
        .toLowerCase()
        .includes(search.toLowerCase()) ||

      requesterName
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesDoc =
      docFilter === "All Document Types" ||
      req.doc_name === docFilter;

    return matchesSearch && matchesDoc;

  });

  // ---------------------------------------------------------------------------
  // AFTER SAVE
  // ---------------------------------------------------------------------------
  function handleSave(updatedRequest) {

    // If request becomes approved,
    // remove it from verification queue
    if (
      updatedRequest.status?.toLowerCase() === "approved"
    ) {

      setRequests((prev) =>
        prev.filter(
          (req) =>
            req.request_id !== updatedRequest.request_id
        )
      );

    } else {

      // Otherwise keep/update it
      setRequests((prev) =>
        prev.map((req) =>
          req.request_id === updatedRequest.request_id
            ? {
                ...req,
                ...updatedRequest,
              }
            : req
        )
      );

    }

    setSelectedReq(null);
  }

  // ---------------------------------------------------------------------------
  // REQUIREMENTS LINKS
  // ---------------------------------------------------------------------------
  function renderRequirements(requirementsPath) {

    let files = requirementsPath;

    if (typeof files === "string") {

      try {

        files = JSON.parse(files);

      } catch (error) {

        console.error(
          "Invalid requirements JSON:",
          error
        );

        return <span>—</span>;
      }
    }

    if (!Array.isArray(files) || files.length === 0) {
      return <span>—</span>;
    }

    return (
      <div className="file-links">

        {files.map((path, index) => (

          <a
            key={index}
            href={`http://localhost/backend/${path}`}
            target="_blank"
            rel="noreferrer"
            className="file-link"
          >
            File {index + 1}
          </a>

        ))}

      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // PAYMENT RECEIPT LINK
  // ---------------------------------------------------------------------------
  function renderReceipt(receiptPath) {

    if (!receiptPath) {
      return <span>—</span>;
    }

    return (
      <a
        href={`http://localhost/backend/${receiptPath}`}
        target="_blank"
        rel="noreferrer"
        className="file-link file-link--green"
      >
        View Receipt
      </a>
    );
  }

  return (

    <div className="verification-queue">

      {/* TOOLBAR */}
      <div className="vq-toolbar">

        <input
          className="vq-search"
          type="text"
          placeholder="Search by reference or name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button className="vq-search-btn">
          SEARCH
        </button>

        <select
          className="vq-filter-select"
          value={docFilter}
          onChange={(e) => setDocFilter(e.target.value)}
        >

          {DOCUMENT_TYPES.map((type) => (

            <option key={type} value={type}>
              {type}
            </option>

          ))}

        </select>

      </div>

      {/* TABLE */}
      <div className="vq-table-card">

        <div className="table-wrapper">

          <table className="vq-table">

            <thead>
              <tr>

                {COLUMNS.map((col) => (
                  <th key={col}>{col}</th>
                ))}

              </tr>
            </thead>

            <tbody>

              {isLoading ? (

                <tr>
                  <td
                    colSpan={COLUMNS.length}
                    className="table-empty"
                  >
                    Loading requests...
                  </td>
                </tr>

              ) : filtered.length === 0 ? (

                <tr>
                  <td
                    colSpan={COLUMNS.length}
                    className="table-empty"
                  >
                    No requests found.
                  </td>
                </tr>

              ) : (

                filtered.map((req) => {

                  // FIX:
                  // Properly display requester name
                  const requesterName =
                    req.requester_name ||
                    req.full_name ||
                    req.name ||
                    "Unknown User";

                  return (

                    <tr key={req.request_id}>

                      {/* REFERENCE */}
                      <td className="cell-reference">
                        {req.reference_no}
                      </td>

                      {/* USER */}
                      <td className="cell-user">
                        {requesterName}
                      </td>

                      {/* DOCUMENT */}
                      <td className="cell-document">
                        {req.doc_name}
                      </td>

                      {/* REQUIREMENTS */}
                      <td className="cell-files">
                        {renderRequirements(
                          req.requirements_path
                        )}
                      </td>

                      {/* PAYMENT */}
                      <td className="cell-payment">
                        {renderReceipt(
                          req.payment_receipt_path
                        )}
                      </td>

                      {/* NOTES */}
                      <td className="cell-notes">
                        {req.notes?.trim()
                          ? req.notes
                          : "—"}
                      </td>

                      {/* DATE */}
                      <td className="cell-date">
                        {new Date(
                          req.created_at
                        ).toLocaleDateString()}
                      </td>

                      {/* STATUS */}
                      <td className="cell-status">

                        <span
                          className={`status-badge status-${req.status
                            .toLowerCase()
                            .replace(/\s+/g, "-")}`}
                        >
                          {req.status}
                        </span>

                      </td>

                      {/* ACTION */}
                      <td className="cell-action">

                        <button
                          className="action-btn"
                          onClick={() =>
                            setSelectedReq(req)
                          }
                        >
                          View
                        </button>

                      </td>

                    </tr>

                  );
                })

              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* MODAL */}
      {selectedReq && (

        <VerificationModal
          request={selectedReq}
          onClose={() => setSelectedReq(null)}
          onSave={handleSave}
        />

      )}

    </div>

  );
}

export default VerificationQueue;