import { Routes, Route, Navigate } from 'react-router-dom';
import { useKitchen } from '../context/KitchenContext.jsx';
import KitchenLoginPage from '../pages/KitchenLoginPage.jsx';
import KitchenDashboardPage from '../pages/KitchenDashboardPage.jsx';
import OrdersPage from '../pages/OrdersPage.jsx';
import LiveKitchenPage from '../pages/LiveKitchenPage.jsx';
import KitchenSettingsPage from '../pages/KitchenSettingsPage.jsx';

// Kitchen routes strictly scoped to kitchen operations.
// Excluded per specification update: Food Management, Order Details / Billing / Invoicing, Reports & Analytics.
function RequireKitchen({ children }) {
  const { user, authLoading } = useKitchen();
  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: '#f8fafc' }}>
        Verifying kitchen session...
      </div>
    );
  }
  if (!user || user.role !== 'kitchen') {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<KitchenLoginPage />} />
      <Route path="/" element={<RequireKitchen><KitchenDashboardPage /></RequireKitchen>} />
      <Route path="/dashboard" element={<RequireKitchen><KitchenDashboardPage /></RequireKitchen>} />
      <Route path="/orders" element={<RequireKitchen><OrdersPage /></RequireKitchen>} />
      <Route path="/live" element={<RequireKitchen><LiveKitchenPage /></RequireKitchen>} />
      <Route path="/settings" element={<RequireKitchen><KitchenSettingsPage /></RequireKitchen>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
