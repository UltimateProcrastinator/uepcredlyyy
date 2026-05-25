// StaffProfile.jsx
// Shows the logged-in staff member's profile information.
// On first load, it fetches the full profile from the backend using
// the user ID saved to localStorage during login.

import { useState, useEffect } from "react";
import api from "../../../assets/api";
import "./StaffProfile.css";

function StaffProfile() {
  // --- STATE ---
  // Stores the profile data fetched from the backend.
  const [profile,      setProfile]      = useState(null);
  const [isLoading,    setIsLoading]    = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // --- FETCH PROFILE ---
  // Runs once when this page first loads.
  // api.getUser() reads the saved user from localStorage (stored during login).
  // api.users.getProfile() fetches the full profile from GET /users/:id.
  useEffect(() => {
    async function loadProfile() {
      const savedUser = api.getUser();

      if (!savedUser) {
        setErrorMessage("No user found. Please log in again.");
        setIsLoading(false);
        return;
      }

      const result = await api.users.getProfile(savedUser.user_id);

      if (result.success && result.data) {
        setProfile(result.data);
      } else {
        console.error("Failed to load profile:", result.message);
        setErrorMessage("Could not load profile. Please try again.");
      }

      setIsLoading(false);
    }

    loadProfile();
  }, []); // Empty [] = runs once on first load

  // --- LOADING STATE ---
  if (isLoading) {
    return <div className="profile-wrapper">Loading profile...</div>;
  }

  // --- ERROR STATE ---
  if (errorMessage) {
    return (
      <div className="profile-wrapper" style={{ color: "#e53e3e" }}>
        {errorMessage}
      </div>
    );
  }

  // --- RENDER ---
  return (
    <div className="profile-wrapper">

      {/* Avatar (shows first letter of first name) + name + email */}
      <div className="profile-header">
        <div className="profile-avatar">
          {/* Show the first letter of the first name as the avatar */}
          {profile.first_name ? profile.first_name.charAt(0).toUpperCase() : "?"}
        </div>
        <div className="profile-header-info">
          <p className="profile-name">
            {profile.first_name} {profile.middle_name} {profile.last_name}
          </p>
          <p className="profile-detail">{profile.email}</p>
          {/* Green "STAFF" badge */}
          <span className="profile-badge profile-badge--staff">STAFF</span>
        </div>
      </div>

      <hr className="profile-divider" />

      {/* Basic Information section */}
      <div className="profile-section">
        <h3 className="profile-section-title">Basic Information</h3>
        <div className="profile-grid">
          <div className="profile-field">
            <p className="profile-field-label">Last Name</p>
            <p className="profile-field-value">{profile.last_name}</p>
          </div>
          <div className="profile-field">
            <p className="profile-field-label">First Name</p>
            <p className="profile-field-value">{profile.first_name}</p>
          </div>
          <div className="profile-field">
            <p className="profile-field-label">Middle Name</p>
            {/* Show a dash if middle name is empty */}
            <p className="profile-field-value">{profile.middle_name || "—"}</p>
          </div>
          <div className="profile-field">
            <p className="profile-field-label">Email Address</p>
            <p className="profile-field-value">{profile.email}</p>
          </div>
        </div>
      </div>

      <hr className="profile-divider" />

      {/* Staff-specific Information section */}
      <div className="profile-section">
        <h3 className="profile-section-title">Staff Information</h3>
        <div className="profile-grid">
          <div className="profile-field">
            <p className="profile-field-label">Employee Number</p>
            <p className="profile-field-value">{profile.employee_number}</p>
          </div>
          <div className="profile-field">
            <p className="profile-field-label">Position</p>
            <p className="profile-field-value">{profile.position}</p>
          </div>
          {/*
            NOTE: Department is not in the database schema.
            If needed in the future, add it to the staffs table first:
            ALTER TABLE staffs ADD COLUMN department VARCHAR(100) NULL;
            Then add it back here as: profile.department
          */}
        </div>
      </div>

    </div>
  );
}

export default StaffProfile;
