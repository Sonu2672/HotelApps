import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Info } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout.jsx';
import BookingSteps from '../components/BookingSteps.jsx';
import { useAdmin } from '../context/AdminContext.jsx';

function StayDetailsPage() {
  const navigate = useNavigate();
  const { stayInfo, setStayInfo, paymentInfo, setPaymentInfo, rooms } =
    useAdmin();
  const [errors, setErrors] = useState({});

  const updateStay = (field, value) => {
    setStayInfo((prev) => ({ ...prev, [field]: value }));
    if (field === 'bookingAmount') {
      setPaymentInfo((prev) => ({ ...prev, totalAmount: value }));
    }
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const updatePayment = (field, value) => {
    setPaymentInfo((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!stayInfo.roomNumber.trim()) next.roomNumber = 'Select a room number.';
    // if (!stayInfo.checkIn) next.checkIn = 'Check-in date is required.';
    // if (!stayInfo.checkOut) next.checkOut = 'Check-out date is required.';
    // if (
    //   stayInfo.checkIn &&
    //   stayInfo.checkOut &&
    //   stayInfo.checkOut < stayInfo.checkIn
    // ) {
    //   next.checkOut = 'Check-out cannot be before check-in.';
    // }

    if (!stayInfo.checkIn) next.checkIn = 'Check-in date is required.';
if (!stayInfo.checkOut) next.checkOut = 'Check-out date is required.';

const today = new Date().toISOString().split('T')[0];

if (stayInfo.checkIn && stayInfo.checkIn < today) {
  next.checkIn = 'Check-in date cannot be in the past.';
}

if (
  stayInfo.checkIn &&
  stayInfo.checkOut &&
  stayInfo.checkOut <= stayInfo.checkIn
) {
  next.checkOut = 'Check-out must be after check-in.';
}

if (
  stayInfo.checkOut &&
  stayInfo.checkOut < today
) {
  next.checkOut = 'Check-out date cannot be in the past.';
}

    
    if (!stayInfo.bookingAmount || Number(stayInfo.bookingAmount) <= 0) {
      next.bookingAmount = 'Enter a valid booking amount.';
    }
    if (
      paymentInfo.paidAmount !== '' &&
      Number(paymentInfo.paidAmount) < 0
    ) {
      next.paidAmount = 'Paid amount cannot be negative.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (validate()) {
      navigate('/admin/booking/summary');
    }
  };

  return (
    <AdminLayout>
      <div className="subpage-header">
        <div className="subpage-header__left">
          <button
            type="button"
            className="icon-circle-btn"
            onClick={() => navigate('/admin/booking')}
            aria-label="Back to guest information"
          >
            <ArrowLeft size={18} />
          </button>
          <h1 className="subpage-header__title">Stay Details &amp; Payment</h1>
        </div>
      </div>

      <BookingSteps currentStep={2} />

      <form className="form-grid" onSubmit={handleNext} noValidate>
        <section className="panel">
          <h2 className="panel__title">Stay Details</h2>
          <div className="form-grid form-grid--2">
            <div className="form-field">
              <label htmlFor="roomNumber">Room Number *</label>
              <select
                id="roomNumber"
                value={stayInfo.roomNumber}
                onChange={(e) => {
                  const chosen = rooms.find((r) => r.number === e.target.value);
                  updateStay('roomNumber', e.target.value);
                  if (chosen) {
                    setStayInfo((prev) => ({
                      ...prev,
                      roomNumber: chosen.number,
                      roomType: chosen.type,
                    }));
                  }
                }}
              >
                {rooms.map((room) => (
                  <option key={room.number} value={room.number}>
                    Room {room.number} ({room.type} — {room.status})
                  </option>
                ))}
              </select>
              {errors.roomNumber && (
                <span className="form-error">{errors.roomNumber}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="roomType">Room Type</label>
              <select
                id="roomType"
                value={stayInfo.roomType}
                onChange={(e) => updateStay('roomType', e.target.value)}
              >
                <option>Deluxe Room</option>
                <option>Deluxe Suite</option>
                <option>Executive Room</option>
                <option>Royal Suite</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="checkIn">Check-in Date *</label>
              {/* <input
                id="checkIn"
                type="date"
                value={stayInfo.checkIn}
                onChange={(e) => updateStay('checkIn', e.target.value)}
              /> */}


              <input
  id="checkIn"
  type="date"
  min={new Date().toISOString().split('T')[0]}
  value={stayInfo.checkIn}
  onChange={(e) => updateStay('checkIn', e.target.value)}
/>

              
              {errors.checkIn && (
                <span className="form-error">{errors.checkIn}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="checkOut">Check-out Date *</label>
              {/* <input
                id="checkOut"
                type="date"
                value={stayInfo.checkOut}
                onChange={(e) => updateStay('checkOut', e.target.value)}
              /> */}


              <input
  id="checkOut"
  type="date"
  min={
    stayInfo.checkIn ||
    new Date().toISOString().split('T')[0]
  }
  value={stayInfo.checkOut}
  onChange={(e) => updateStay('checkOut', e.target.value)}
/>
              
              {errors.checkOut && (
                <span className="form-error">{errors.checkOut}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="guests">Number of Guests</label>
              <input
                id="guests"
                type="number"
                min="1"
                max="8"
                value={stayInfo.guests}
                onChange={(e) => updateStay('guests', Number(e.target.value))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="bookingAmount">Booking Amount (₹) *</label>
              <input
                id="bookingAmount"
                type="number"
                min="0"
                placeholder="e.g. 3000"
                value={stayInfo.bookingAmount}
                onChange={(e) => updateStay('bookingAmount', e.target.value)}
              />
              {errors.bookingAmount && (
                <span className="form-error">{errors.bookingAmount}</span>
              )}
            </div>
          </div>
        </section>

        <section className="panel">
          <h2 className="panel__title">Payment Information</h2>
          <div className="form-grid form-grid--2">
            <div className="form-field">
              <label htmlFor="totalAmount">Total Amount (₹)</label>
              <input
                id="totalAmount"
                type="number"
                min="0"
                value={paymentInfo.totalAmount || stayInfo.bookingAmount}
                onChange={(e) => updatePayment('totalAmount', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="paidAmount">Paid Amount (₹)</label>
              <input
                id="paidAmount"
                type="number"
                min="0"
                placeholder="0"
                value={paymentInfo.paidAmount}
                onChange={(e) => updatePayment('paidAmount', e.target.value)}
              />
              {errors.paidAmount && (
                <span className="form-error">{errors.paidAmount}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="paymentMethod">Payment Method</label>
              <select
                id="paymentMethod"
                value={paymentInfo.method}
                onChange={(e) => updatePayment('method', e.target.value)}
              >
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Online (Razorpay — Future Backend)">
                  Online (Razorpay — Future Backend)
                </option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="paymentStatus">Payment Status</label>
              <select
                id="paymentStatus"
                value={paymentInfo.status}
                onChange={(e) => updatePayment('status', e.target.value)}
              >
                <option value="Pending">Pending</option>
                <option value="Partially Paid">Partially Paid</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
          </div>

          <div className="demo-note" role="note">
            <Info size={16} />
            <span>
              Frontend-only phase: Razorpay or payment gateway integration is
              deferred to the backend phase.
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => navigate('/admin/booking')}
            >
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>
            <button type="submit" className="btn btn--gold">
              <span>Review Booking Summary</span>
              <ArrowRight size={17} />
            </button>
          </div>
        </section>
      </form>
    </AdminLayout>
  );
}

export default StayDetailsPage;
