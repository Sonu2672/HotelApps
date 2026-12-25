import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout.jsx';
import BookingSteps from '../components/BookingSteps.jsx';
import { useAdmin } from '../context/AdminContext.jsx';

function GuestInfoPage() {
  const navigate = useNavigate();
  const { guestInfo, setGuestInfo } = useAdmin();
  const [errors, setErrors] = useState({});

  const updateField = (field, value) => {
    setGuestInfo((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!guestInfo.firstName.trim()) {
      nextErrors.firstName = 'First name is required.';
    }
    if (!guestInfo.lastName.trim()) {
      nextErrors.lastName = 'Last name is required.';
    }
    if (!/^\d{10}$/.test(guestInfo.mobile.trim())) {
      nextErrors.mobile = 'Enter a valid 10-digit mobile number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestInfo.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (validate()) {
      navigate('/admin/booking/stay');
    }
  };

  return (
    <AdminLayout>
      <div className="subpage-header">
        <div className="subpage-header__left">
          <button
            type="button"
            className="icon-circle-btn"
            onClick={() => navigate('/admin')}
            aria-label="Back to dashboard"
          >
            <ArrowLeft size={18} />
          </button>
          <h1 className="subpage-header__title">Guest Information</h1>
        </div>
      </div>

      <BookingSteps currentStep={1} />

      <form className="panel" onSubmit={handleNext} noValidate>
        <h2 className="panel__title">Enter Guest Personal Details</h2>

        <div className="form-grid form-grid--2">
          <div className="form-field">
            <label htmlFor="firstName">First Name *</label>
            <input
              id="firstName"
              type="text"
              placeholder="e.g. Aarav"
              value={guestInfo.firstName}
              onChange={(e) => updateField('firstName', e.target.value)}
            />
            {errors.firstName && (
              <span className="form-error">{errors.firstName}</span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="lastName">Last Name *</label>
            <input
              id="lastName"
              type="text"
              placeholder="e.g. Sharma"
              value={guestInfo.lastName}
              onChange={(e) => updateField('lastName', e.target.value)}
            />
            {errors.lastName && (
              <span className="form-error">{errors.lastName}</span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="mobile">Mobile Number *</label>
            <input
              id="mobile"
              type="tel"
              placeholder="10-digit mobile number"
              value={guestInfo.mobile}
              onChange={(e) => updateField('mobile', e.target.value)}
            />
            {errors.mobile && (
              <span className="form-error">{errors.mobile}</span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="email">Email Address *</label>
            <input
              id="email"
              type="email"
              placeholder="guest@example.com"
              value={guestInfo.email}
              onChange={(e) => updateField('email', e.target.value)}
            />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="idType">ID Proof Type</label>
            <select
              id="idType"
              value={guestInfo.idType}
              onChange={(e) => updateField('idType', e.target.value)}
            >
              <option>Aadhaar / Passport</option>
              <option>Driving License</option>
              <option>Voter ID</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
          <button type="submit" className="btn btn--gold">
            <span>Next: Stay Details</span>
            <ArrowRight size={17} />
          </button>
        </div>
      </form>
    </AdminLayout>
  );
}

export default GuestInfoPage;
