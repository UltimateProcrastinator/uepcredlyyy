// StudentFields.jsx
// Extra fields that appear on the registration form when "Student" is selected.
// Props received from RegistrationForm:
//   - formData:     the shared object holding all field values
//   - onChange:     function to call when a text input changes
//   - onFileChange: function to call when a file is selected

import InputField from "../../../components/common/InputField";

function StudentFields({ formData, onChange, onFileChange }) {
  return (
    <>
      {/* Student ID number */}
      <InputField
        label="Student number"
        name="studentNumber"
        className="registration-field"
        value={formData.studentNumber}
        onChange={onChange}
        required
      />

      {/* The course/program the student is enrolled in */}
      <InputField
        label="Course"
        name="course"
        className="registration-field"
        value={formData.course}
        onChange={onChange}
        required
      />

      {/* Which year they are currently in (e.g., 1, 2, 3, 4) */}
      <InputField
        label="Year level"
        name="yearLevel"
        className="registration-field"
        value={formData.yearLevel}
        onChange={onChange}
        required
      />

      {/* File upload for their valid ID.
          Note: file inputs use onFileChange, not onChange,
          because they provide a File object instead of a text value. */}
      <InputField
        label="Valid ID (e.g., Student ID)"
        name="validID"
        type="file"
        className="registration-field"
        onChange={onFileChange}
        required
      />
    </>
  );
}

export default StudentFields;
