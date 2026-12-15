import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Sends signed-out users to /login, unverified students to /verify,
// and users with the wrong role to their own home page.
export default function ProtectedRoute({ role, allowUnverified, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/home'} replace />;
  if (user.role === 'student' && !user.verified && !allowUnverified) return <Navigate to="/verify" replace />;
  return children;
}
