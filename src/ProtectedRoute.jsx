// ProtectedRoute.jsx
// This component protects pages that require the user to be logged in.
// Wrap any Route element with this to prevent unauthorized access.
//
// How it works:
//   1. Checks if a token exists in localStorage (user is logged in)
//   2. If logged in, checks if the user's role is allowed for this page
//   3. If both pass → shows the page
//   4. If either fails → redirects to /login automatically
//
// Usage in App.jsx:
//   <Route path="/staff" element={
//     <ProtectedRoute allowedRoles={["staff", "admin"]}>
//       <StaffDashboard />
//     </ProtectedRoute>
//   } />
//
// NOTE: This is currently commented out for testing purposes.
//       Uncomment when ready to enforce login protection.

// import { Navigate } from "react-router-dom";
// import api from "./assets/api";

// function ProtectedRoute({ children, allowedRoles }) {
//
//   const user = api.getUser();
//
//   // Not logged in at all → redirect to /login
//   if (!api.auth.isLoggedIn()) {
//     return <Navigate to="/login" replace />;
//   }
//
//   // Logged in but the user's role isn't allowed on this page
//   // e.g. a student trying to access /staff
//   if (allowedRoles && !allowedRoles.includes(user?.role)) {
//     return <Navigate to="/login" replace />;
//   }
//
//   // All checks passed — render the protected page
//   return children;
// }

// export default ProtectedRoute;
