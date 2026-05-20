import Sidebar from "../../components/layout/sidebar/Sidebar";
import "./Dashboard.css";

function Dashboard({
  role = "student",
  activeItem = "dashboard",
  onNavigate,
  onLogout,
  userName = "Juan Dela Cruz",
  userDetail = "Student ID: 123456",
  children,
}) {
  return (
    <div className="dashboard-layout">
      <Sidebar
        role={role}
        activeItem={activeItem}
        onNavigate={onNavigate}
        onLogout={onLogout}
        userName={userName}
        userDetail={userDetail}
      />
      <main className="dashboard-content">{children}</main>
    </div>
  );
}

export default Dashboard;
