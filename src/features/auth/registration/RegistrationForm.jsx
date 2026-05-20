  import { useState } from "react";
  import Button from "../../../components/common/Button";
  import InputField from "../../../components/common/InputField";
  import Anchor from "../../../components/common/Anchor";
  import Title from "../../../components/common/Title";
  import StudentFields from "./StudentFields";
  import AlumniFields from "./AlumniFields";
  import StaffFields from "./StaffFields";
  import "../../../assets/Global.css";
  import "./Registration.css";

  function RegistrationForm() {
    const [role, setRole] = useState("");

    const roleFields = {
      student: <StudentFields />,
      alumni: <AlumniFields />,
      staff: <StaffFields />,
    };

    return (
      <div className="registration-form-container">
        <form className="registration-form">
          <p className="registration-form-header">Account Sign-Up</p>

          <div className="form-grid">
            <InputField label="Last name" name="lastName" className="registration-field" />

            <InputField label="First name" name="firstName" className="registration-field" />

            <InputField label="Middle name" name="middleName" className="registration-field" />

            <InputField label="Email address" name="email" type="email" className="registration-field" />

            <InputField label="Password" name="password" type="password" className="registration-field" />

            <div className="registration-field">
              <label>Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="">Select role</option>
                <option value="student">Student</option>
                <option value="alumni">Alumni</option>
                <option value="staff">Staff</option>
              </select>
            </div>
          </div>

          <hr />

          {role && <div className="form-grid">{roleFields[role]}</div>}

          <Button type="submit" text="SUBMIT FOR APPROVAL" className="registration-button" />

          <hr />

          <Anchor text="Already have an account?" linkText="Log in" linkHref="/login" className="form-link" />
        </form>
      </div>
    );
  }

  export default RegistrationForm;