import "./StaffProfile.css";

function StaffProfile({
  firstName      = "Example",
  middleName     = "Dela",
  lastName       = "Example",
  email          = "staff@uep.edu.ph",
  employeeNumber = "EMP-123456",
  position       = "Registrar Staff",
  department     = "Registrar's Office",
}) {
  return (
    <div className="profile-wrapper">

      {/* ── Avatar & Name ───────────────────────── */}
      <div className="profile-header">
        <div className="profile-avatar">
          {firstName.charAt(0).toUpperCase()}
        </div>
        <div className="profile-header-info">
          <p className="profile-name">{firstName} {middleName} {lastName}</p>
          <p className="profile-detail">{email}</p>
          <span className="profile-badge profile-badge--staff">STAFF</span>
        </div>
      </div>

      <hr className="profile-divider" />

      {/* ── Basic Information ────────────────────── */}
      <div className="profile-section">
        <h3 className="profile-section-title">Basic Information</h3>
        <div className="profile-grid">
          <div className="profile-field">
            <p className="profile-field-label">Last Name</p>
            <p className="profile-field-value">{lastName}</p>
          </div>
          <div className="profile-field">
            <p className="profile-field-label">First Name</p>
            <p className="profile-field-value">{firstName}</p>
          </div>
          <div className="profile-field">
            <p className="profile-field-label">Middle Name</p>
            <p className="profile-field-value">{middleName || "—"}</p>
          </div>
          <div className="profile-field">
            <p className="profile-field-label">Email Address</p>
            <p className="profile-field-value">{email}</p>
          </div>
        </div>
      </div>

      <hr className="profile-divider" />

      {/* ── Staff Information ────────────────────── */}
      <div className="profile-section">
        <h3 className="profile-section-title">Staff Information</h3>
        <div className="profile-grid">
          <div className="profile-field">
            <p className="profile-field-label">Employee Number</p>
            <p className="profile-field-value">{employeeNumber}</p>
          </div>
          <div className="profile-field">
            <p className="profile-field-label">Position</p>
            <p className="profile-field-value">{position}</p>
          </div>
          <div className="profile-field">
            <p className="profile-field-label">Department</p>
            <p className="profile-field-value">{department}</p>
          </div>
        </div>
      </div>

    </div>
  );
}

export default StaffProfile;