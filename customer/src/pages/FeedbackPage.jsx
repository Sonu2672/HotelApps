import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Star } from 'lucide-react';
import CustomerLayout from '../layouts/CustomerLayout.jsx';
import TopHeader from '../components/TopHeader.jsx';
import { useCustomer } from '../context/CustomerContext.jsx';
import chefFeedback from '../assets/chef_feedback.jpg';
import './FeedbackPage.css';

function FeedbackPage() {
  const navigate = useNavigate();
  const { orders, submitFeedback } = useCustomer();
  const [selectedOrderId, setSelectedOrderId] = useState(orders[0]?.orderId || '');
  const [rating, setRating] = useState(4);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const targetOrderId = selectedOrderId || orders[0]?.orderId;
    if (!targetOrderId) {
      setErrorMsg('Please place an order before submitting feedback.');
      return;
    }

    setSubmitting(true);
    try {
      await submitFeedback(targetOrderId, rating, comment.trim());
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to submit feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CustomerLayout variant="light">
      <TopHeader title="Give Feedback" backTo="/home" />

      <div className="feedback-page">
        <img
          src={chefFeedback}
          alt="Royal Stay Chef"
          className="feedback-chef-img"
        />

        {submitted ? (
          <div className="feedback-done">
            <CheckCircle2 size={46} color="#16a34a" />
            <h2>Thank you for your feedback!</h2>
            <p>
              You rated us <strong>{rating} / 5</strong>. Your feedback has been
              saved.
            </p>
            <button
              type="button"
              className="btn btn--navy btn--full"
              onClick={() => navigate('/home')}
            >
              Back to Home
            </button>
          </div>
        ) : (
          <form className="feedback-form" onSubmit={handleSubmit}>
            <div className="feedback-headings">
              <h2>How was your experience?</h2>
              <p>Your feedback helps us serve you better!</p>
            </div>

            {orders.length > 0 && (
              <select
                value={selectedOrderId || orders[0]?.orderId}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.65rem 0.75rem',
                  borderRadius: '0.65rem',
                  border: '1px solid var(--border-light)',
                  background: 'var(--surface-bg)',
                  color: 'var(--text-dark)',
                  fontSize: '0.88rem',
                }}
                aria-label="Select order"
              >
                {orders.map((order) => (
                  <option key={order.orderId} value={order.orderId}>
                    Order #{order.orderId} — ₹{order.total}
                  </option>
                ))}
              </select>
            )}

            <div className="star-row" role="radiogroup" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map((value) => {
                const active = value <= (hoverRating || rating);
                return (
                  <button
                    key={value}
                    type="button"
                    className="star-btn"
                    onClick={() => setRating(value)}
                    onMouseEnter={() => setHoverRating(value)}
                    onMouseLeave={() => setHoverRating(0)}
                    aria-label={`Rate ${value} out of 5`}
                    aria-checked={rating === value}
                    role="radio"
                  >
                    <Star
                      size={36}
                      fill={active ? '#f4be37' : '#ffffff'}
                      color={active ? '#f4be37' : '#cbd5e1'}
                      strokeWidth={1.6}
                    />
                  </button>
                );
              })}
            </div>

            <textarea
              className="feedback-textarea"
              rows={4}
              placeholder="Write your review..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              aria-label="Write your review"
            />

            {errorMsg && (
              <div style={{ color: 'var(--danger)', fontSize: '0.82rem', fontWeight: 600 }}>
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              className="btn btn--navy btn--full"
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </form>
        )}
      </div>
    </CustomerLayout>
  );
}

export default FeedbackPage;
