// UserProfile.jsx
// Shows the logged-in student/alumni's profile information.
// On first load, fetches the full profile from GET /users/:id
// using the user ID saved to localStorage during login.

import { useState, useEffect } from "react";
import api from "../../../assets/api";
import "./UserProfile.css";

function UserProfile() {
  const [profile,   setProfile]   = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error,     setError]     = useState("");

  // -------------------------------------------------------------------------
  // FETCH PROFILE ON FIRST LOAD
  // api.getUser() reads from localStorage (saved during login).
  // api.users.getProfile() fetches full details from GET /users/:id.
  // -------------------------------------------------------------------------
  useEffect(() => {
    async function loadProfile() {
      const savedUser = api.getUser();

      if (!savedUser) {
        setError("No user found. Please log in again.");
        setIsLoading(false);
        return;
      }

      const result = await api.users.getProfile(savedUser.user_id);

      if (result.success && result.data) {
        setProfile(result.data);
      } else {
        setError("Could not load profile. Please try again.");
        console.error("Failed to load profile:", result.message);
      }

      setIsLoading(false);
    }

    loadProfile();
  }, []); // Empty [] = only runs once on first load

  // Loading state
  if (isLoading) {
    return <div className="profile-wrapper">Loading profile...</div>;
  }

  // Error state
  if (error) {
    return (
      <div className="profile-wrapper" style={{ color: "#e53e3e" }}>
        {error}
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // ROLE-SPECIFIC FIELDS
  // Each role has different extra fields from the backend.
  // student → student_number, course, year_level
  // alumni  → alumni_number, course, year_graduated
  // -------------------------------------------------------------------------
  const roleFields = {
    student: [
      { label: "Student Number", value: profile.student_number },
      { label: "Course",         value: profile.course         },
      { label: "Year Level",     value: profile.year_level     },
    ],
    alumni: [
      { label: "Alumni Number",  value: profile.alumni_number  },
      { label: "Course",         value: profile.course         },
      { label: "Year Graduated", value: profile.year_graduated },
    ],
  }[profile.role] ?? [];

  // Badge CSS class based on role
  const roleBadgeClass = {
    student: "profile-badge--student",
    alumni:  "profile-badge--alumni",
  }[profile.role] ?? "profile-badge--student";

  return (
    <div className="profile-wrapper">

      {/* Avatar + name + email */}
      <div className="profile-header">
        <div className="profile-avatar">
          {/* First letter of first name as avatar */}
          {profile.first_name ? profile.first_name.charAt(0).toUpperCase() : "?"}
        </div>
        <div className="profile-header-info">
          <p className="profile-name">
            {profile.first_name} {profile.middle_name} {profile.last_name}
          </p>
          <p className="profile-detail">{profile.email}</p>
          <span className={`profile-badge ${roleBadgeClass}`}>
            {profile.role.toUpperCase()}
          </span>
        </div>
      </div>

      <hr className="profile-divider" />

      {/* Basic Information */}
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
            <p className="profile-field-value">{profile.middle_name || "—"}</p>
          </div>
          <div className="profile-field">
            <p className="profile-field-label">Email Address</p>
            <p className="profile-field-value">{profile.email}</p>
          </div>
        </div>
      </div>

      <hr className="profile-divider" />

      {/* Role-specific Information */}
      <div className="profile-section">
        <h3 className="profile-section-title">
          {profile.role.charAt(0).toUpperCase() + profile.role.slice(1)} Information
        </h3>
        <div className="profile-grid">
          {roleFields.map((field) => (
            <div key={field.label} className="profile-field">
              <p className="profile-field-label">{field.label}</p>
              <p className="profile-field-value">{field.value || "—"}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

export default UserProfile;