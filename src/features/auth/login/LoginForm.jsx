import Button from "../../../components/common/Button";
import InputField from "../../../components/common/InputField";
import Anchor from "../../../components/common/Anchor";
import Title from "../../../components/common/Title";
import "../../../assets/Global.css";
import "./Login.css";

function LoginForm() {
  return (
    <div className="login-form-container">
      <Title className="login-page-title" />

      <form action="" className="login-form">
        <h1 className="login-form-header">Welcome Back!</h1>
        <h6 className="login-form-subheader">Sign in to continue</h6>

        <InputField label="Email" name="email" type="email" className="login-field" />

        <InputField label="Password" name="password" type="password" className="login-field" />

        <Button type="submit" text="LOG IN" className="login-button" />

        <Anchor text="Don't have an account yet?" linkText="Sign up" linkHref="/registration" className="form-link" />
      </form>
    </div>
  );
}

export default LoginForm;