// RegistrationForm.jsx
// This is the sign-up page. It collects the user's basic info,
// plus extra fields depending on whether they are a Student, Alumni, or Staff.
// The form data is sent to the backend for approval.

import { useState } from "react";
import { useNavigate } from "react-router-dom";

// Reusable UI components
import Button from "../../../components/common/Button";
import InputField from "../../../components/common/InputField";
import Anchor from "../../../components/common/Anchor";
import Title from "../../../components/common/Title";

// Extra fields that appear depending on the selected role
import StudentFields from "./StudentFields";
import AlumniFields from "./AlumniFields";
import StaffFields from "./StaffFields";

// api.js handles all communication with the PHP backend.
// api.auth.register() sends the FormData to POST /auth/register
import api from "../../../assets/api";

// Styles
import "../../../assets/Global.css";
import "./Registration.css";

function RegistrationForm() {
  // --- STATE ---
  // formData holds all the values the user types.
  // We use one object so all fields are in one place.
  const [formData, setFormData] = useState({
    lastName: "",
    firstName: "",
    middleName: "",
    email: "",
    password: "",
    role: "",

    // Student-specific fields
    studentNumber: "",
    course: "",
    yearLevel: "",

    // Alumni-specific fields
    alumniNumber: "",
    yearGraduated: "",

    // Staff-specific fields
    employeeNumber: "",
    position: "",

    // Shared — the actual file object from the file input
    validID: null,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const navigate = useNavigate();

  // --- HANDLE REGULAR INPUT CHANGE ---
  // This single function handles ALL text/select inputs.
  // e.target.name matches the "name" prop on each InputField.
  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous, // copy all existing fields
      [name]: value, // overwrite just this one field
    }));
  }

  // --- HANDLE FILE INPUT CHANGE ---
  // File inputs work differently — we read from event.target.files
  function handleFileChange(event) {
    const file = event.target.files[0];
    setFormData((previous) => ({
      ...previous,
      validID: file,
    }));
  }

  // --- HANDLE SUBMIT ---
  // Runs when the user clicks "SUBMIT FOR APPROVAL".
  // Uses FormData (not JSON) because we're sending a file.
  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    // Basic checks before hitting the backend
    if (!formData.role) {
      setErrorMessage("Please select a role (Student, Alumni, or Staff).");
      return;
    }

    if (!formData.validID) {
      setErrorMessage("Please upload a valid ID.");
      return;
    }

    setIsLoading(true);

    try {
      // FormData is used instead of JSON because we're sending a file.
      // The browser sets the Content-Type header automatically — don't set it manually.
      const payload = new FormData();

      // -----------------------------------------------------------------------
      // IMPORTANT: Field names here must match exactly what AuthController.php
      // reads from $_POST. PHP uses snake_case, so we convert here.
      // e.g. formData.firstName → "first_name" in PHP
      // -----------------------------------------------------------------------

      // Base fields — every role sends these
      payload.append("first_name", formData.firstName);
      payload.append("last_name", formData.lastName);
      payload.append("middle_name", formData.middleName);
      payload.append("email", formData.email);
      payload.append("password", formData.password);
      payload.append("role", formData.role);

      // Role-specific fields — only append what's relevant to the selected role
      if (formData.role === "student") {
        payload.append("student_number", formData.studentNumber);
        payload.append("course", formData.course);
        payload.append("year_level", formData.yearLevel);
      }

      if (formData.role === "alumni") {
        payload.append("alumni_number", formData.alumniNumber);
        payload.append("course", formData.course);
        payload.append("year_graduated", formData.yearGraduated);
      }

      if (formData.role === "staff") {
        payload.append("employee_number", formData.employeeNumber);
        payload.append("position", formData.position);
      }

      // File upload — "valid_id" must match $_FILES['valid_id'] in AuthController.php
      payload.append("valid_id", formData.validID);

      // api.auth.register() sends POST to /auth/register on our PHP backend
      const result = await api.auth.register(payload);

      if (result.success) {
        // Registration submitted — user must wait for staff approval before logging in
        setSuccessMessage(
          "Registration submitted! Please wait for staff approval before logging in.",
        );

        // Redirect to login after 3 seconds
        setTimeout(() => navigate("/login"), 3000);
      } else {
        // Backend returned an error (e.g. email already taken)
        setErrorMessage(
          result.message || "Registration failed. Please try again.",
        );
      }
    } catch (error) {
      console.error("Registration error:", error);
      setErrorMessage("Cannot connect to server. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  }

  // --- RENDER ---
  return (
    <div className="registration-form-container">
      <form onSubmit={handleSubmit} className="registration-form">
        <p className="registration-form-header">Account Sign-Up</p>

        {/* Basic info fields — everyone fills these out */}
        <div className="form-grid">
          <InputField
            label="Last name"
            name="lastName"
            className="registration-field"
            value={formData.lastName}
            onChange={handleChange}
            required
          />

          <InputField
            label="First name"
            name="firstName"
            className="registration-field"
            value={formData.firstName}
            onChange={handleChange}
            required
          />

          <InputField
            label="Middle name"
            name="middleName"
            className="registration-field"
            value={formData.middleName}
            onChange={handleChange}
          />

          <InputField
            label="Email address"
            name="email"
            type="email"
            className="registration-field"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <InputField
            label="Password"
            name="password"
            type="password"
            className="registration-field"
            value={formData.password}
            onChange={handleChange}
            required
          />

          {/* Role selector — controls which extra fields appear below */}
          <div className="registration-field">
            <label>Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
            >
              <option value="">Select role</option>
              <option value="student">Student</option>
              <option value="alumni">Alumni</option>
              <option value="staff">Staff</option>
            </select>
          </div>
        </div>

        <hr />

        {/*
          Show role-specific fields only after a role is selected.
          We pass formData and handleChange/handleFileChange down as props
          so the child components can read and update the same shared state.
        */}
        {formData.role === "student" && (
          <div className="form-grid">
            <StudentFields
              formData={formData}
              onChange={handleChange}
              onFileChange={handleFileChange}
            />
          </div>
        )}

        {formData.role === "alumni" && (
          <div className="form-grid">
            <AlumniFields
              formData={formData}
              onChange={handleChange}
              onFileChange={handleFileChange}
            />
          </div>
        )}

        {formData.role === "staff" && (
          <div className="form-grid">
            <StaffFields
              formData={formData}
              onChange={handleChange}
              onFileChange={handleFileChange}
            />
          </div>
        )}

        {/* Show error or success messages */}
        {errorMessage && <p className="error-message">{errorMessage}</p>}
        {successMessage && <p className="success-message">{successMessage}</p>}

        <Button
          type="submit"
          text={isLoading ? "Submitting..." : "SUBMIT FOR APPROVAL"}
          className="registration-button"
          disabled={isLoading}
        />

        <hr />

        <Anchor
          text="Already have an account?"
          linkText="Log in"
          linkHref="/login"
          className="form-link"
        />
      </form>
    </div>
  );
}

export default RegistrationForm;
