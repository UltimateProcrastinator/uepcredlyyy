import { useState, useEffect } from "react";
import { TorIcon, DiplomaIcon, GoodMoralIcon, EnrollmentIcon } from "./icons/DocumentIcons";
import api from "../../../../assets/api";
import "./DocumentSelectStep.css";

// Maps doc_code from the database to the correct icon component
const ICON_MAP = {
  TOR:          <TorIcon />,
  DIPLOMA:      <DiplomaIcon />,
  GOOD_MORAL:   <GoodMoralIcon />,
  ENROLLMENT:   <EnrollmentIcon />,
};

function DocumentSelectStep({ onSelect }) {
  const [documents, setDocuments] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState("");

  // Fetch document types from the database on first load
  useEffect(() => {
    async function fetchDocuments() {
      try {
        const result = await api.documents.getAll();

        if (result.success) {
          setDocuments(result.data);
        } else {
          setError(result.message || "Failed to load documents.");
        }
      } catch (err) {
        setError("Could not connect to the server.");
      } finally {
        setLoading(false);
      }
    }

    fetchDocuments();
  }, []);

  if (loading) {
    return (
      <div className="doc-select-step">
        <h2 className="doc-select-title">Select Document Type</h2>
        <p className="doc-select-loading">Loading documents...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="doc-select-step">
        <h2 className="doc-select-title">Select Document Type</h2>
        <p className="doc-select-error">{error}</p>
        <button className="doc-select-retry" onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="doc-select-step">
      <h2 className="doc-select-title">Select Document Type</h2>
      <div className="doc-select-grid">
        {documents.map((doc) => (
          <button
            key={doc.doc_id}
            className="doc-card"
            onClick={() => onSelect?.({
              id:    doc.doc_id,          // numeric ID from DB — used in POST /requests
              code:  doc.doc_code,
              name:  doc.doc_name,
              price: doc.processing_fee,
              days:  doc.processing_days,
            })}
          >
            <div className="doc-card-icon">
              {ICON_MAP[doc.doc_code] ?? null}
            </div>
            <p className="doc-card-name">{doc.doc_name}</p>
            <p className="doc-card-price">₱ {doc.processing_fee.toFixed(2)} PHP</p>
          </button>
        ))}
      </div>
    </div>
  );
}

export default DocumentSelectStep;