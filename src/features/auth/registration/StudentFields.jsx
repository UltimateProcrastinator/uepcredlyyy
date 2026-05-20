import InputField from "../../../components/common/InputField";

function StudentFields() {
  return (
    <>
      <InputField
        label="Student number"
        name="studentNumber"
        className="registration-field"
      />

      <InputField label="Course" name="course" className="registration-field" />

      <InputField
        label="Year level"
        name="yearLevel"
        className="registration-field"
      />

      <InputField
        label="Valid ID (e.g., Student ID)"
        name="validID"
        type="file"
        className="registration-field"
      />
    </>
  );
}

export default StudentFields;
