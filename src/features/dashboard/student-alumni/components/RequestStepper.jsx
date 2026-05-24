import React from "react";
import "./RequestStepper.css";

const STEPS = [
  { number: 1, label: "Select" },
  { number: 2, label: "Details" },
  { number: 3, label: "Payment" },
  { number: 4, label: "Done" },
];

function RequestStepper({ currentStep }) {
  return (
    <div className="stepper">
      {STEPS.map((step, index) => {
        const isCompleted = step.number < currentStep;
        const isActive = step.number === currentStep;

        return (
          <React.Fragment key={step.number}>
            <div className={`stepper-step ${isActive ? "active" : ""} ${isCompleted ? "completed" : ""}`}>
              <span className="stepper-step-label">
                {step.number}. {step.label}
              </span>
            </div>
            {index < STEPS.length - 1 && (
              <div className={`stepper-connector ${isCompleted ? "completed" : ""}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default RequestStepper;
