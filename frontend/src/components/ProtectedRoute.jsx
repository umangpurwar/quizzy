import { Navigate } from 'react-router-dom';
import { getUser, isAuthenticated } from '../utils/auth';

export default function ProtectedRoute({ children, role }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  if (role) {
    const user = getUser();
    if (!user || user.role !== role) {
      return <Navigate to="/unauthorized" replace />;
    }
  }
  return children;
}
