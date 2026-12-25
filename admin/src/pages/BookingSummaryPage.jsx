import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Edit3 } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout.jsx';
import BookingSteps from '../components/BookingSteps.jsx';
import { useAdmin } from '../context/AdminContext.jsx';

function BookingSummaryPage() {
  const navigate = useNavigate();
  const { guestInfo, stayInfo, paymentInfo, confirmBooking } = useAdmin();
  const [validationError, setValidationError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleConfirm = async () => {
    if (!guestInfo.firstName || !guestInfo.mobile || !stayInfo.checkIn || !stayInfo.checkOut) {
      setValidationError(
        'Please complete Guest Information and Stay Details before confirming.'
      );
      return;
    }
    setValidationError('');
    setSubmitting(true);
    try {
      await confirmBooking();
      navigate('/admin/booking/qr');
    } catch (err) {
      setValidationError(err.message || 'Unable to confirm booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout>
      <div className="subpage-header">
        <div className="subpage-header__left">
          <button
            type="button"
            className="icon-circle-btn"
            onClick={() => navigate('/admin/booking/stay')}
            aria-label="Back to stay details"
          >
            <ArrowLeft size={18} />
          </button>
          <h1 className="subpage-header__title">Booking Summary</h1>
        </div>
      </div>

      <BookingSteps currentStep={3} />

      {validationError && (
        <div className="demo-note" role="alert" style={{ borderColor: '#ef4444', color: '#fecaca' }}>
          {validationError}
        </div>
      )}

      <div className="dash-row dash-row--2">
        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">Guest Information</h2>
            <button
              type="button"
              className="btn btn--outline"
              style={{ padding: '0.35rem 0.7rem', minHeight: 'auto', fontSize: '0.78rem' }}
              onClick={() => navigate('/admin/booking')}
            >
              <Edit3 size={13} />
              <span>Edit</span>
            </button>
          </div>
          <div className="bill-lines">
            <div className="bill-line">
              <span>Full Name</span>
              <strong>
                {guestInfo.firstName || '—'} {guestInfo.lastName}
              </strong>
            </div>
            <div className="bill-line">
              <span>Mobile</span>
              <span>{guestInfo.mobile || '—'}</span>
            </div>
            <div className="bill-line">
              <span>Email</span>
              <span>{guestInfo.email || '—'}</span>
            </div>
            <div className="bill-line">
              <span>ID Proof</span>
              <span>{guestInfo.idType}</span>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">Stay &amp; Payment</h2>
            <button
              type="button"
              className="btn btn--outline"
              style={{ padding: '0.35rem 0.7rem', minHeight: 'auto', fontSize: '0.78rem' }}
              onClick={() => navigate('/admin/booking/stay')}
            >
              <Edit3 size={13} />
              <span>Edit</span>
            </button>
          </div>
          <div className="bill-lines">
            <div className="bill-line">
              <span>Room</span>
              <strong>
                Room {stayInfo.roomNumber} ({stayInfo.roomType})
              </strong>
            </div>
            <div className="bill-line">
              <span>Check-in / Check-out</span>
              <span>
                {stayInfo.checkIn || '—'} → {stayInfo.checkOut || '—'}
              </span>
            </div>
            <div className="bill-line">
              <span>Guests</span>
              <span>{stayInfo.guests}</span>
            </div>
            <div className="bill-line">
              <span>Payment Method</span>
              <span>{paymentInfo.method}</span>
            </div>
            <div className="bill-line">
              <span>Payment Status</span>
              <span>{paymentInfo.status}</span>
            </div>
            <div className="bill-line">
              <span>Paid Amount</span>
              <span>₹{paymentInfo.paidAmount || 0}</span>
            </div>
            <div className="bill-line bill-line--total">
              <strong>Total Booking Amount</strong>
              <strong>₹{paymentInfo.totalAmount || stayInfo.bookingAmount || 0}</strong>
            </div>
          </div>
        </section>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn btn--outline"
          onClick={() => navigate('/admin/booking/stay')}
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>
        <button type="button" className="btn btn--gold" onClick={handleConfirm} disabled={submitting}>
          <CheckCircle2 size={18} />
          <span>{submitting ? 'Saving Booking...' : 'Confirm Booking & Generate QR'}</span>
        </button>
      </div>
    </AdminLayout>
  );
}

export default BookingSummaryPage;
