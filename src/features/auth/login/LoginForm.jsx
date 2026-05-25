// LoginForm.jsx
// This is the login page. It collects the user's email and password,
// then sends them to the backend to check if the account exists.

// useState: lets us store and update values (like what the user typed)
// useNavigate: lets us send the user to a different page after login
import { useState } from "react";
import { useNavigate } from "react-router-dom";

// Reusable UI components
import Button from "../../../components/common/Button";
import InputField from "../../../components/common/InputField";
import Anchor from "../../../components/common/Anchor";
import Title from "../../../components/common/Title";

// api.js handles all communication with the PHP backend.
// Instead of writing fetch() directly here, we call api.auth.login()
// which handles the URL, headers, and token saving for us.
import api from "../../../assets/api";

// Styles
import "../../../assets/Global.css";
import "./Login.css";

function LoginForm() {
  // --- STATE ---
  // These variables hold the values the user types into the form.
  // The second item (e.g. setEmail) is how we update the value.
  const [email,        setEmail]        = useState(""); // stores the email input
  const [password,     setPassword]     = useState(""); // stores the password input
  const [isLoading,    setIsLoading]    = useState(false); // shows loading while waiting
  const [errorMessage, setErrorMessage] = useState(""); // shows error if login fails

  // useNavigate lets us redirect the user to another page
  const navigate = useNavigate();

  // --- HANDLE SUBMIT ---
  // This function runs when the user clicks "LOG IN".
  // It sends the email and password to the backend API.
  async function handleSubmit(event) {
    // Prevent the default browser behavior of refreshing the page on form submit
    event.preventDefault();

    // Clear any old error messages
    setErrorMessage("");

    // Basic check before hitting the backend
    if (!email || !password) {
      setErrorMessage("Please enter your email and password.");
      return;
    }

    // Show loading state so the user knows something is happening
    setIsLoading(true);

    try {
      // api.auth.login() sends POST to /auth/login on our PHP backend.
      // It also automatically saves the token and user to localStorage
      // if login is successful — no need to do that manually here.
      const result = await api.auth.login(email, password);

      if (result.success) {
        // Login worked — get the saved user to check their role
        const user = api.getUser();

        // Redirect based on role:
        // staff and admin → staff dashboard
        // student and alumni → student-alumni dashboard
        if (user.role === "staff" || user.role === "admin") {
          navigate("/staff");
        } else {
          navigate("/stu-alu");
        }

      } else {
        // Backend returned an error (wrong password, not verified, etc.)
        setErrorMessage(result.message || "Login failed. Please try again.");
      }

    } catch (error) {
      // Network error — e.g. XAMPP isn't running
      console.error("Login error:", error);
      setErrorMessage("Cannot connect to server. Please try again later.");

    } finally {
      // Always hide loading when done, success or fail
      setIsLoading(false);
    }
  }

  // --- RENDER ---
  // This is what the user sees on screen.
  return (
    <div className="login-form-container">
      {/* App title/logo at the top */}
      <Title className="login-page-title" />

      {/* The login form */}
      <form onSubmit={handleSubmit} className="login-form">
        <h1 className="login-form-header">Welcome Back!</h1>
        <h6 className="login-form-subheader">Sign in to continue</h6>

        {/* Email input */}
        <InputField
          label="Email"
          name="email"
          type="email"
          className="login-field"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        {/* Password input */}
        <InputField
          label="Password"
          name="password"
          type="password"
          className="login-field"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {/* Show error message if login fails */}
        {errorMessage && (
          <p className="error-message">{errorMessage}</p>
        )}

        {/* Submit button — disabled while loading so user can't click twice */}
        <Button
          type="submit"
          text={isLoading ? "Logging in..." : "LOG IN"}
          className="login-button"
          disabled={isLoading}
        />

        {/* Link to registration page */}
        <Anchor
          text="Don't have an account yet?"
          linkText="Sign up"
          linkHref="/registration"
          className="form-link"
        />
      </form>
    </div>
  );
}

export default LoginForm;