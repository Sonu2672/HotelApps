import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import CustomerLayout from '../layouts/CustomerLayout.jsx';
import { useCustomer } from '../context/CustomerContext.jsx';
import './OrderSuccessPage.css';

function OrderSuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { orders, activeOrder, setActiveOrderId } = useCustomer();

  const orderId = location.state?.orderId;
  const order =
    orders.find((entry) => entry.id === orderId) || activeOrder || orders[0];

  const handleTrack = () => {
    if (order) {
      setActiveOrderId(order.id);
    }
    navigate('/track-order');
  };

  return (
    <CustomerLayout variant="light">
      <div className="success-page">
        <div className="success-check" aria-hidden="true">
          <Check size={44} strokeWidth={3.2} />
        </div>

        <h1 className="success-title">
          Order Placed
          <br />
          Successfully!
        </h1>

        <p className="success-desc">
          Your order <strong>#{order?.id || 'ORD1005'}</strong> has been placed
          for <strong>{order?.roomNumber || 'Room 101'}</strong>. You will get
          updates shortly.
        </p>

        {order && (
          <div className="success-summary">
            <span>Total Amount</span>
            <strong>₹{order.total}</strong>
          </div>
        )}

        <div className="success-cloche" aria-hidden="true">
          <svg width="150" height="86" viewBox="0 0 150 86" fill="none">
            <ellipse cx="75" cy="70" rx="64" ry="8" fill="#0f1b33" opacity="0.12" />
            <circle cx="75" cy="18" r="8" fill="#f4be37" />
            <path
              d="M25 60C25 32.3858 47.3858 18 75 18C102.614 18 125 32.3858 125 60H25Z"
              fill="url(#clocheGold)"
            />
            <rect x="14" y="59" width="122" height="9" rx="4.5" fill="#b78313" />
            <path
              d="M42 46C46 34 57 26 70 24"
              stroke="#fff4c4"
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.7"
            />
            <defs>
              <linearGradient
                id="clocheGold"
                x1="75"
                y1="18"
                x2="75"
                y2="60"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#fde68a" />
                <stop offset="0.55" stopColor="#f4be37" />
                <stop offset="1" stopColor="#c78e12" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="success-actions">
          <button
            type="button"
            className="btn btn--navy btn--full"
            onClick={handleTrack}
          >
            <span>Track Order</span>
            <ArrowRight size={18} />
          </button>
          <button
            type="button"
            className="btn btn--outline btn--full"
            onClick={() => navigate('/home')}
          >
            Back to Home
          </button>
        </div>
      </div>
    </CustomerLayout>
  );
}

export default OrderSuccessPage;
