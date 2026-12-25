import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Banknote,
  CreditCard,
  Info,
  Smartphone,
} from 'lucide-react';
import CustomerLayout from '../layouts/CustomerLayout.jsx';
import TopHeader from '../components/TopHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useCustomer } from '../context/CustomerContext.jsx';
import { customerApi } from '../services/api.js';
import './CheckoutPage.css';

const PAYMENT_OPTIONS = [
  {
    id: 'UPI (Google Pay, PhonePe)',
    label: 'UPI (Google Pay, PhonePe)',
    subtitle: 'Instant payment via Razorpay when configured',
    icon: Smartphone,
  },
  {
    id: 'Cash (Add to Room Bill)',
    label: 'Cash (Add to Room Bill)',
    subtitle: 'Added to your active room folio',
    icon: Banknote,
  },
  {
    id: 'Online Payment',
    label: 'Online Payment',
    subtitle: 'Cards / Net Banking via Razorpay Checkout',
    icon: CreditCard,
  },
];

function CheckoutPage() {
  const navigate = useNavigate();
  const { user, activeBooking, cart, cartSummary, guestInfo, placeOrder } =
    useCustomer();
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_OPTIONS[1].id);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (cart.length === 0) {
    return (
      <CustomerLayout>
        <TopHeader title="Checkout" backTo="/menu" />
        <EmptyState
          title="No items to checkout"
          description="Add food from the menu before placing an order."
          action={
            <button
              type="button"
              className="btn btn--gold"
              onClick={() => navigate('/menu')}
            >
              Browse Menu
            </button>
          }
        />
      </CustomerLayout>
    );
  }

  const handlePlaceOrder = async () => {
    setErrorMsg('');

    if (!user || !activeBooking) {
      setErrorMsg(
        'Active room QR guest session is required to place an order. Please scan your room QR code or sign in.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeOrder(paymentMethod, notes.trim());

      if (
        paymentMethod === 'Online Payment' ||
        paymentMethod === 'UPI (Google Pay, PhonePe)'
      ) {
        try {
          const rzpOrder = await customerApi.createPaymentOrder(order.orderId);
          // Load Razorpay script dynamically if keyId is returned by backend
          if (rzpOrder?.keyId && window.Razorpay) {
            const rzp = new window.Razorpay({
              key: rzpOrder.keyId,
              amount: rzpOrder.amount,
              currency: rzpOrder.currency,
              name: 'Royal Stay Hotel & Resorts',
              description: `Order #${order.orderId}`,
              order_id: rzpOrder.razorpayOrderId,
              handler: async (response) => {
                await customerApi.verifyPayment({
                  orderId: order.orderId,
                  ...response,
                });
                navigate('/order-success', { state: { orderId: order.orderId } });
              },
            });
            rzp.open();
            return;
          }
        } catch (payErr) {
          // Order saved with Pending payment status; show real backend message (e.g. Razorpay keys missing)
          setErrorMsg(
            `Order #${order.orderId} saved (Pending Payment). ${payErr.message}`
          );
          setSubmitting(false);
          return;
        }
      }

      navigate('/order-success', { state: { orderId: order.orderId } });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CustomerLayout>
      <TopHeader title="Checkout" backTo="/cart" />

      <div className="checkout-page">
        <section className="checkout-card">
          <div className="checkout-card__head">
            <h2 className="checkout-card__title">Order Summary</h2>
            <span className="items-count-badge">
              {cartSummary.itemCount}{' '}
              {cartSummary.itemCount === 1 ? 'Item' : 'Items'}
            </span>
          </div>

          <div className="checkout-room-meta">
            Delivering to <strong>{guestInfo.roomNumber}</strong>
            {activeBooking?.bookingId ? ` (${activeBooking.bookingId})` : ''}
          </div>

          <ul className="checkout-items">
            {cart.map((item) => (
              <li key={item.id} className="checkout-items__row">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>₹{item.price * item.quantity}</span>
              </li>
            ))}
          </ul>

          <div className="price-summary__divider" />

          <div className="checkout-summary-row">
            <span>Subtotal</span>
            <span>₹{cartSummary.subtotal}</span>
          </div>
          <div className="checkout-summary-row">
            <span>GST (5%)</span>
            <span>₹{cartSummary.gst}</span>
          </div>
          <div className="checkout-summary-row checkout-summary-row--total">
            <strong>Total Amount</strong>
            <strong>₹{cartSummary.total}</strong>
          </div>
        </section>

        <section className="checkout-card">
          <h2 className="checkout-card__title">Special Instructions</h2>
          <textarea
            className="checkout-notes"
            rows={2}
            placeholder="Less spicy, extra tissues, cutlery..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            aria-label="Special instructions for kitchen"
          />
        </section>

        <section className="checkout-card">
          <h2 className="checkout-card__title">Payment Method</h2>
          <div className="payment-options" role="radiogroup" aria-label="Payment Method">
            {PAYMENT_OPTIONS.map((option) => {
              const Icon = option.icon;
              const selected = paymentMethod === option.id;
              return (
                <label
                  key={option.id}
                  className={`payment-option ${
                    selected ? 'payment-option--selected' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={option.id}
                    checked={selected}
                    onChange={() => setPaymentMethod(option.id)}
                    className="payment-option__radio"
                  />
                  <span className="payment-option__icon">
                    <Icon size={18} />
                  </span>
                  <span className="payment-option__text">
                    <strong>{option.label}</strong>
                    <small>{option.subtitle}</small>
                  </span>
                </label>
              );
            })}
          </div>
        </section>

        {errorMsg && (
          <div className="checkout-notice" role="alert" style={{ background: '#fee2e2', borderColor: '#fca5a5', color: '#991b1b' }}>
            <Info size={15} />
            <span>{errorMsg}</span>
          </div>
        )}

        <button
          type="button"
          className="btn btn--navy btn--full checkout-submit"
          onClick={handlePlaceOrder}
          disabled={submitting}
        >
          <span>{submitting ? 'Placing Order...' : 'Place Order'}</span>
          <ArrowRight size={18} />
        </button>
      </div>
    </CustomerLayout>
  );
}

export default CheckoutPage;
