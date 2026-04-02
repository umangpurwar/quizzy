import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, role }) {
  const token = localStorage.getItem("token");
  const userRaw = localStorage.getItem("user");

  // No token → send to login
  if (!token) return <Navigate to="/login" replace />;

  // Parse user for role check
  let user = null;
  try {
    user = userRaw ? JSON.parse(userRaw) : null;
  } catch {
    return <Navigate to="/login" replace />;
  }

  // Role required but user doesn't have it
  if (role && user?.role !== role) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
