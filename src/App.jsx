import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginForm from "./features/auth/login/LoginForm";
import RegistrationForm from "./features/auth/registration/RegistrationForm";
import StudentAlumniDashboard from "./features/dashboard/student-alumni/StudentAlumniDashboard";
import StaffDashboard from "./features/dashboard/staff/StaffDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"            element={<LoginForm />}             />
        <Route path="/login"       element={<LoginForm />}             />
        <Route path="/registration" element={<RegistrationForm />}     />
        <Route path="/stu-alu"     element={<StudentAlumniDashboard />}/>
        <Route path="/staff"       element={<StaffDashboard />}        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;