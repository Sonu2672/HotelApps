import { Routes, Route, Navigate } from 'react-router-dom';
import { useAdmin } from '../context/AdminContext.jsx';
import DashboardPage from '../pages/DashboardPage.jsx';
import AdminLoginPage from '../pages/AdminLoginPage.jsx';
import GuestInfoPage from '../pages/GuestInfoPage.jsx';
import StayDetailsPage from '../pages/StayDetailsPage.jsx';
import BookingSummaryPage from '../pages/BookingSummaryPage.jsx';
import BookingQRPage from '../pages/BookingQRPage.jsx';
import RoomsPage from '../pages/RoomsPage.jsx';
import AdminKitchenPage from '../pages/AdminKitchenPage.jsx';
import AdminReportsPage from '../pages/AdminReportsPage.jsx';
import AdminSettingsPage from '../pages/AdminSettingsPage.jsx';

function RequireAdmin({ children }) {
  const { user, authLoading } = useAdmin();
  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: '#f8fafc' }}>
        Verifying session...
      </div>
    );
  }
  if (!user || user.role !== 'admin') {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin" replace />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin" element={<RequireAdmin><DashboardPage /></RequireAdmin>} />
      <Route path="/admin/booking" element={<RequireAdmin><GuestInfoPage /></RequireAdmin>} />
      <Route path="/admin/booking/stay" element={<RequireAdmin><StayDetailsPage /></RequireAdmin>} />
      <Route path="/admin/booking/summary" element={<RequireAdmin><BookingSummaryPage /></RequireAdmin>} />
      <Route path="/admin/booking/qr" element={<RequireAdmin><BookingQRPage /></RequireAdmin>} />
      <Route path="/admin/rooms" element={<RequireAdmin><RoomsPage /></RequireAdmin>} />
      <Route path="/admin/kitchen" element={<RequireAdmin><AdminKitchenPage /></RequireAdmin>} />
      <Route path="/admin/reports" element={<RequireAdmin><AdminReportsPage /></RequireAdmin>} />
      <Route path="/admin/settings" element={<RequireAdmin><AdminSettingsPage /></RequireAdmin>} />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}

export default AppRoutes;
