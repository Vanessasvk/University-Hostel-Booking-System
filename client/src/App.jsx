import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';

import Login from './pages/Login';
import Signup from './pages/Signup';
import Home from './pages/Home';
import Payments from './pages/Payments';
import InstalmentPlan from './pages/InstalmentPlan';
import InstalmentSchedule from './pages/InstalmentSchedule';
import PenaltyBreakdown from './pages/PenaltyBreakdown';
import Rooms from './pages/Rooms';
import RoomChangeRequest from './pages/RoomChangeRequest';
import RoomChangeStatus from './pages/RoomChangeStatus';
import AroundBani from './pages/AroundBani';
import Reviews from './pages/Reviews';
import Support from './pages/Support';
import Profile from './pages/Profile';
import Verify from './pages/Verify';
import Notifications from './pages/Notifications';
import PaymentCheckout from './pages/PaymentCheckout';
import AdminDashboard from './pages/admin/AdminDashboard';
import NotFound from './pages/NotFound';

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/home'} replace />;
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route
        path="/verify"
        element={
          <ProtectedRoute role="student" allowUnverified>
            <Verify />
          </ProtectedRoute>
        }
      />

      {/* Student pages – share the bottom tab bar */}
      <Route
        element={
          <ProtectedRoute role="student">
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/home" element={<Home />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/payments/plan" element={<InstalmentPlan />} />
        <Route path="/payments/pay" element={<PaymentCheckout />} />
        <Route path="/payments/instalments" element={<InstalmentSchedule />} />
        <Route path="/payments/penalty/:no" element={<PenaltyBreakdown />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/rooms/change" element={<RoomChangeRequest />} />
        <Route path="/rooms/change/status" element={<RoomChangeStatus />} />
        <Route path="/around" element={<AroundBani />} />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="/support" element={<Support />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/notifications" element={<Notifications />} />
      </Route>

      {/* Staff */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
