import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  Check,
  Copy,
  Info,
  Printer,
  RefreshCw,
} from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout.jsx';
import BookingSteps from '../components/BookingSteps.jsx';
import RoyalStayBrand from '../components/RoyalStayBrand.jsx';
import { useAdmin } from '../context/AdminContext.jsx';

function BookingQRPage() {
  const navigate = useNavigate();
  const { confirmedBooking, stayInfo, guestInfo, resetBookingFlow } =
    useAdmin();
  const [copied, setCopied] = useState(false);

  // const qrValue =
  //   confirmedBooking?.qrUrl ||
  //   `http://localhost:5173/?room=${encodeURIComponent(
  //     stayInfo.roomNumber || '101'
  //   )}`;

    const qrValue = confirmedBooking?.qrUrl;

  if (!qrValue) {
    return (
      <AdminLayout>
        <div className="demo-note" role="alert">
          Backend-generated guest QR URL is unavailable. Confirm the booking again.
        </div>
      </AdminLayout>
    );
  }

  const roomLabel = confirmedBooking?.stay?.roomNumber || stayInfo.roomNumber || '101';
  const guestName =
    `${confirmedBooking?.guest?.firstName || guestInfo.firstName || 'Guest'} ${
      confirmedBooking?.guest?.lastName || guestInfo.lastName || ''
    }`.trim();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(qrValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AdminLayout>
      <div className="subpage-header no-print">
        <div className="subpage-header__left">
          <button
            type="button"
            className="icon-circle-btn"
            onClick={() => navigate('/admin')}
            aria-label="Back to dashboard"
          >
            <ArrowLeft size={18} />
          </button>
          <h1 className="subpage-header__title">Guest Access QR Code</h1>
        </div>
      </div>

      <div className="no-print">
        <BookingSteps currentStep={4} />
      </div>

      <section
        className="panel"
        style={{
          alignItems: 'center',
          textAlign: 'center',
          padding: '2rem 1.5rem',
          maxWidth: '34rem',
          margin: '0 auto',
          width: '100%',
        }}
      >
        <RoyalStayBrand size="md" />
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
          Scan to access In-Room Dining for{' '}
          <strong style={{ color: 'var(--gold-400)' }}>Room {roomLabel}</strong>
        </p>

        <div
          style={{
            background: '#ffffff',
            padding: '1.25rem',
            borderRadius: '1rem',
            boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
          }}
        >
          <QRCodeSVG
            value={qrValue}
            size={210}
            level="H"
            includeMargin={false}
            bgColor="#ffffff"
            fgColor="#09152b"
          />
        </div>

        <div style={{ fontSize: '0.86rem', color: 'var(--text-light)' }}>
          Guest: <strong>{guestName}</strong>
          {confirmedBooking?.reference && (
            <>
              {' '}
              • Ref: <strong>{confirmedBooking.reference}</strong>
            </>
          )}
        </div>

        <div
          style={{
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
            wordBreak: 'break-all',
            background: '#071226',
            padding: '0.55rem 0.85rem',
            borderRadius: '0.5rem',
            border: '1px solid var(--border-navy)',
            width: '100%',
          }}
        >
          {qrValue}
        </div>

        <div className="demo-note no-print" role="note" style={{ textAlign: 'left' }}>
          <Info size={16} />
          <span>
                       This QR uses the guest access URL returned by the backend for this
            confirmed booking.
          </span>
        </div>

        <div className="bill-btn-row no-print" style={{ width: '100%' }}>
          <button type="button" className="btn btn--outline" onClick={handleCopy}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
            <span>{copied ? 'Link Copied' : 'Copy Link'}</span>
          </button>
          <button
            type="button"
            className="btn btn--blue"
            onClick={() => window.print()}
          >
            <Printer size={16} />
            <span>Print QR</span>
          </button>
        </div>

        <button
          type="button"
          className="btn btn--gold btn--full no-print"
          onClick={() => {
            resetBookingFlow();
            navigate('/admin/booking');
          }}
        >
          <RefreshCw size={16} />
          <span>Start New Booking</span>
        </button>
      </section>
    </AdminLayout>
  );
}

export default BookingQRPage;
