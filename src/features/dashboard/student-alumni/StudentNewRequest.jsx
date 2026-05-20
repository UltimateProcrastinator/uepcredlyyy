import React from "react";
import "./StudentNewRequest.css";

const DOCUMENTS = [
  {
    id: "tor",
    name: "Transcript of Records (TOR)",
    price: 200.00,
    icon: (
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="10" y="4" width="36" height="46" rx="3" stroke="#4A90D9" strokeWidth="3" fill="#EBF4FF"/>
        <line x1="18" y1="16" x2="38" y2="16" stroke="#4A90D9" strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="18" y1="24" x2="38" y2="24" stroke="#4A90D9" strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="18" y1="32" x2="30" y2="32" stroke="#4A90D9" strokeWidth="2.5" strokeLinecap="round"/>
        <circle cx="46" cy="46" r="12" fill="#EBF4FF" stroke="#4A90D9" strokeWidth="2.5"/>
        <polyline points="41,46 45,50 52,42" stroke="#4A90D9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    id: "diploma",
    name: "Diploma Copy/Replacement",
    price: 200.00,
    icon: (
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="8" y="10" width="40" height="30" rx="3" stroke="#4A90D9" strokeWidth="3" fill="#EBF4FF"/>
        <line x1="16" y1="20" x2="40" y2="20" stroke="#4A90D9" strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="16" y1="28" x2="32" y2="28" stroke="#4A90D9" strokeWidth="2.5" strokeLinecap="round"/>
        <circle cx="28" cy="50" r="6" fill="#EBF4FF" stroke="#4A90D9" strokeWidth="2.5"/>
        <line x1="22" y1="40" x2="20" y2="56" stroke="#4A90D9" strokeWidth="2" strokeLinecap="round"/>
        <line x1="34" y1="40" x2="36" y2="56" stroke="#4A90D9" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    id: "good-moral",
    name: "Certificate of Good Moral",
    price: 200.00,
    icon: (
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M32 6 L54 16 L54 34 C54 46 44 56 32 60 C20 56 10 46 10 34 L10 16 Z" stroke="#4A90D9" strokeWidth="3" fill="#EBF4FF"/>
        <polyline points="22,32 29,39 42,25" stroke="#4A90D9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    id: "enrollment",
    name: "Certificate of Enrollment",
    price: 200.00,
    icon: (
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="10" y="4" width="36" height="46" rx="3" stroke="#4A90D9" strokeWidth="3" fill="#EBF4FF"/>
        <line x1="18" y1="16" x2="38" y2="16" stroke="#4A90D9" strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="18" y1="24" x2="38" y2="24" stroke="#4A90D9" strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="18" y1="32" x2="30" y2="32" stroke="#4A90D9" strokeWidth="2.5" strokeLinecap="round"/>
        <circle cx="46" cy="46" r="12" fill="#EBF4FF" stroke="#4A90D9" strokeWidth="2.5"/>
        <line x1="46" y1="40" x2="46" y2="52" stroke="#4A90D9" strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="40" y1="46" x2="52" y2="46" stroke="#4A90D9" strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
    ),
  },
];

function StudentNewRequest({ onSelectDocument }) {
  return (
    <div className="new-request">
      <div className="document-grid">
        {DOCUMENTS.map((doc) => (
          <button
            key={doc.id}
            className="document-card"
            onClick={() => onSelectDocument?.(doc)}
          >
            <div className="document-card-icon">{doc.icon}</div>
            <p className="document-card-name">{doc.name}</p>
            <p className="document-card-price">₱ {doc.price.toFixed(2)} PHP</p>
          </button>
        ))}
      </div>
    </div>
  );
}

export default StudentNewRequest;