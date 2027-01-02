import { Routes, Route, Navigate } from 'react-router-dom';
import WelcomePage from '../pages/WelcomePage.jsx';
import LoginPage from '../pages/LoginPage.jsx';
import HomePage from '../pages/HomePage.jsx';
import MenuPage from '../pages/MenuPage.jsx';
import FoodDetailsPage from '../pages/FoodDetailsPage.jsx';
import CartPage from '../pages/CartPage.jsx';
import CheckoutPage from '../pages/CheckoutPage.jsx';
import OrderSuccessPage from '../pages/OrderSuccessPage.jsx';
import TrackOrderPage from '../pages/TrackOrderPage.jsx';
import OrderHistoryPage from '../pages/OrderHistoryPage.jsx';
import BillPage from '../pages/BillPage.jsx';
import FeedbackPage from '../pages/FeedbackPage.jsx';
import ProfilePage from '../pages/ProfilePage.jsx';
import QrScannerPage from '../pages/QrScannerPage.jsx';
function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<WelcomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/home" element={<HomePage />} />
      <Route path="/menu" element={<MenuPage />} />
      <Route path="/food/:id" element={<FoodDetailsPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/order-success" element={<OrderSuccessPage />} />
      <Route path="/track-order" element={<TrackOrderPage />} />
      <Route path="/orders" element={<OrderHistoryPage />} />
      <Route path="/order-history" element={<OrderHistoryPage />} />
      <Route path="/bill/:id" element={<BillPage />} />
      <Route path="/feedback" element={<FeedbackPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      {/* <Route path="*" element={<Navigate to="/" replace />} /> */}
       <Route path="/qr-scanner" element={<QrScannerPage />} />

       <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
