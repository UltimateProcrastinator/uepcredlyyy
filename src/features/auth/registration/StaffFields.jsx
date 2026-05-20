import InputField from "../../../components/common/InputField";

function StaffFields() {
  return (
    <>
      <InputField
        label="Employee number"
        name="employeeNumber"
        className="registration-field"
      />

      <InputField
        label="Position"
        name="position"
        type="select"
        className="registration-field"
      />

      <InputField
        label="Department"
        name="department"
        type="select"
        className="registration-field"
      />

      <InputField
        label="Valid ID (e.g., Employee ID)"
        name="validID"
        type="file"
        className="registration-field"
      />
    </>
  );
}

export default StaffFields;
