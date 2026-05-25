// StaffFields.jsx
// Extra fields that appear on the registration form when "Staff" is selected.
// Props received from RegistrationForm:
//   - formData:     the shared object holding all field values
//   - onChange:     function to call when a text input changes
//   - onFileChange: function to call when a file is selected

import InputField from "../../../components/common/InputField";

function StaffFields({ formData, onChange, onFileChange }) {
  return (
    <>
      {/* The staff member's employee ID number */}
      <InputField
        label="Employee number"
        name="employeeNumber"
        className="registration-field"
        value={formData.employeeNumber}
        onChange={onChange}
        required
      />

      {/* Their job position */}
      <div className="registration-field">
        <label>Position</label>
        <select
          name="position"
          value={formData.position}
          onChange={onChange}
          required
        >
          <option value="">Select position</option>
          <option value="registrar">Registrar</option>
          <option value="admin">Admin</option>
          <option value="faculty">Faculty</option>
        </select>
      </div>

      {/*
        REMOVED: Department field.
        The staffs table in the database does not have a department column.
        If you need departments in the future, add it to the schema first:
        ALTER TABLE staffs ADD COLUMN department VARCHAR(100) NULL;
        Then add it back here.
      */}

      {/* File upload for their valid ID */}
      <InputField
        label="Valid ID (e.g., Employee ID)"
        name="validID"
        type="file"
        className="registration-field"
        onChange={onFileChange}
        required
      />
    </>
  );
}

export default StaffFields;