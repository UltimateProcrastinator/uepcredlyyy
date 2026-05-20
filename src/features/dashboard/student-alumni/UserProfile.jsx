import "./UserProfile.css";

function UserProfile({
  firstName      = "Juan",
  middleName     = "Santos",
  lastName       = "Dela Cruz",
  email          = "juan@uep.edu.ph",
  role           = "student",
  studentNumber  = "2021-00123",
  course         = "Bachelor of Science in Information Technology",
  yearLevel      = "3rd Year",
  alumniNumber   = "",
  yearGraduated  = "",
  employeeNumber = "",
  position       = "",
  department     = "",
}) {

  const roleBadgeClass = {
    student: "profile-badge--student",
    alumni:  "profile-badge--alumni",
    staff:   "profile-badge--staff",
  }[role] ?? "profile-badge--student";

  const roleFields = {
    student: [
      { label: "Student Number", value: studentNumber },
      { label: "Course",         value: course        },
      { label: "Year Level",     value: yearLevel     },
    ],
    alumni: [
      { label: "Alumni Number",  value: alumniNumber  },
      { label: "Course",         value: course        },
      { label: "Year Graduated", value: yearGraduated },
    ],
    staff: [
      { label: "Employee Number", value: employeeNumber },
      { label: "Position",        value: position       },
      { label: "Department",      value: department     },
    ],
  }[role] ?? [];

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
          <span className={`profile-badge ${roleBadgeClass}`}>
            {role.toUpperCase()}
          </span>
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

      {/* ── Role-specific Information ─────────────── */}
      <div className="profile-section">
        <h3 className="profile-section-title">
          {role.charAt(0).toUpperCase() + role.slice(1)} Information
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