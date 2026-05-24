// AlumniFields.jsx
// Extra fields that appear on the registration form when "Alumni" is selected.
// Props received from RegistrationForm:
//   - formData:     the shared object holding all field values
//   - onChange:     function to call when a text input changes
//   - onFileChange: function to call when a file is selected

import InputField from "../../../components/common/InputField";

function AlumniFields({ formData, onChange, onFileChange }) {
  return (
    <>
      {/* The alumni's ID number assigned by the school */}
      <InputField
        label="Alumni number"
        name="alumniNumber"
        className="registration-field"
        value={formData.alumniNumber}
        onChange={onChange}
        required
      />

      {/* The course/program they graduated from */}
      <InputField
        label="Course"
        name="course"
        className="registration-field"
        value={formData.course}
        onChange={onChange}
        required
      />

      {/* The year they graduated (e.g., 2023) */}
      <InputField
        label="Year graduated"
        name="yearGraduated"
        className="registration-field"
        value={formData.yearGraduated}
        onChange={onChange}
        required
      />

      {/* File upload for their valid ID.
          Note: file inputs use onFileChange, not onChange,
          because they provide a File object instead of a text value. */}
      <InputField
        label="Valid ID (e.g., Alumni ID)"
        name="validID"
        type="file"
        className="registration-field"
        onChange={onFileChange}
        required
      />
    </>
  );
}

export default AlumniFields;
