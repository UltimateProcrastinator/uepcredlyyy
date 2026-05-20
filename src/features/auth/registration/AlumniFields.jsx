import InputField from "../../../components/common/InputField";

function AlumniFields() {
  return (
    <>
      <InputField
        label="Alumni number"
        name="alumniNumber"
        className="registration-field"
      />

      <InputField label="Course" name="course" className="registration-field" />

      <InputField
        label="Year graduated"
        name="yearGraduated"
        className="registration-field"
      />

      <InputField
        label="Valid ID (e.g., Alumni ID)"
        name="validID"
        type="file"
        className="registration-field"
      />
    </>
  );
}

export default AlumniFields;
