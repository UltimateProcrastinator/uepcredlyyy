// StudentNewRequest.jsx
import React, { useState } from "react";
import RequestStepper from "./components/RequestStepper";
import DocumentSelectStep from "./components/DocumentSelectStep";
import RequestDetailsStep from "./components/RequestDetailsStep";
import PaymentStep from "./components/PaymentStep";
import DoneStep from "./components/DoneStep";
import "./StudentNewRequest.css";

function StudentNewRequest() {
  const [step,             setStep]             = useState(1);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [requestDetails,   setRequestDetails]   = useState(null);
  const [submissionResult, setSubmissionResult] = useState(null);

  const handleSelectDocument = (doc) => {
    setSelectedDocument(doc);
    setStep(2);
  };

  const handleDetailsProceed = (details) => {
    setRequestDetails(details);
    setStep(3);
  };

  const handlePaymentSubmit = (result) => {
    setSubmissionResult(result);
    setStep(4);
  };

  const handleReset = () => {
    setStep(1);
    setSelectedDocument(null);
    setRequestDetails(null);
    setSubmissionResult(null);
  };

  return (
    <div className="new-request">
      <RequestStepper currentStep={step} />
      <div className="new-request-card">
        {step === 1 && (
          <DocumentSelectStep onSelect={handleSelectDocument} />
        )}
        {step === 2 && (
          <RequestDetailsStep
            document={selectedDocument}
            onProceed={handleDetailsProceed}
            onChangeType={() => setStep(1)}
          />
        )}
        {step === 3 && (
          <PaymentStep
            document={selectedDocument}
            details={requestDetails}
            onSubmit={handlePaymentSubmit}
            onBack={() => setStep(2)}
          />
        )}
        {step === 4 && (
          <DoneStep
            document={selectedDocument}
            submissionResult={submissionResult}
            onSubmitAnother={handleReset}
          />
        )}
      </div>
    </div>
  );
}

export default StudentNewRequest;