// Dashboard.jsx
// This is the shared layout wrapper used by BOTH the staff and student-alumni dashboards.
// It places the Sidebar on the left and the current page content on the right.
//
// Props:
//   role       - "staff" or "student" — tells the Sidebar which menu items to show
//   activeItem - the ID of the currently selected sidebar item (e.g. "dashboard")
//   onNavigate - function called when a sidebar item is clicked (receives the item ID)
//   onLogout   - function called when the logout button is clicked
//   userName   - the full name shown at the bottom of the sidebar
//   userDetail - a subtitle shown below the name (e.g. "Employee ID: 123456")
//   children   - the page content rendered in the main area (passed by StaffDashboard etc.)

import Sidebar from "../../components/layout/sidebar/Sidebar";
import "./Dashboard.css";

function Dashboard({
  role       = "student",
  activeItem = "dashboard",
  onNavigate,
  onLogout,
  userName   = "Juan Dela Cruz",
  userDetail = "Student Number: 123456",
  children,
}) {
  return (
    // Outer flex container: sidebar on the left, content on the right
    <div className="dashboard-layout">

      {/* Sidebar — fixed on the left, receives navigation state */}
      <Sidebar
        role       ={role}
        activeItem ={activeItem}
        onNavigate ={onNavigate}
        onLogout   ={onLogout}
        userName   ={userName}
        userDetail ={userDetail}
      />

      {/* Main content area — renders whatever page is currently active */}
      <main className="dashboard-content">
        {children}
      </main>

    </div>
  );
}

export default Dashboard;
