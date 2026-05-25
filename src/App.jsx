// App.jsx
// This is the main file that sets up all the "pages" of our app.
// Think of it like a table of contents — each Route is one page.

// BrowserRouter: wraps everything so React knows we're using URL-based navigation
// Routes: holds all our page definitions
// Route: maps a URL path to a component (page)
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Import each page component
import LoginForm from "./features/auth/login/LoginForm";
import RegistrationForm from "./features/auth/registration/RegistrationForm";
import StudentAlumniDashboard from "./features/dashboard/student-alumni/StudentAlumniDashboard";
import StaffDashboard from "./features/dashboard/staff/StaffDashboard";

// ProtectedRoute guards pages that require login.
// Currently commented out — uncomment when done testing.
// import ProtectedRoute from "./ProtectedRoute";

function App() {
  return (
    // BrowserRouter enables navigation between pages without reloading
    <BrowserRouter>
      <Routes>
        {/* When the user visits "/", show the LoginForm */}
        <Route path="/"             element={<LoginForm />}              />

        {/* "/login" also shows the LoginForm */}
        <Route path="/login"        element={<LoginForm />}              />

        {/* "/registration" shows the sign-up form */}
        <Route path="/registration" element={<RegistrationForm />}       />

        {/* "/stu-alu" is the dashboard for students and alumni */}
        {/* TODO: wrap with ProtectedRoute when done testing */}
        {/* <Route path="/stu-alu" element={
              <ProtectedRoute allowedRoles={["student", "alumni"]}>
                <StudentAlumniDashboard />
              </ProtectedRoute>
            } /> */}
        <Route path="/stu-alu"      element={<StudentAlumniDashboard />} />

        {/* "/staff" is the dashboard for staff members */}
        {/* TODO: wrap with ProtectedRoute when done testing */}
        {/* <Route path="/staff" element={
              <ProtectedRoute allowedRoles={["staff", "admin"]}>
                <StaffDashboard />
              </ProtectedRoute>
            } /> */}
        <Route path="/staff"        element={<StaffDashboard />}         />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
