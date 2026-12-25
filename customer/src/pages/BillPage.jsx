import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, Download, Share2 } from 'lucide-react';
import CustomerLayout from '../layouts/CustomerLayout.jsx';
import TopHeader from '../components/TopHeader.jsx';
import RoyalStayBrand from '../components/RoyalStayBrand.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { customerApi } from '../services/api.js';
import './BillPage.css';

function BillPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [sharedNotice, setSharedNotice] = useState(false);

  useEffect(() => {
    setLoading(true);
    setErrorMsg('');
    customerApi
      .getOrderBill(id)
      .then((res) => setBill(res.bill))
      .catch((err) => setErrorMsg(err.message || 'Unable to load bill.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <CustomerLayout variant="light">
        <TopHeader title="Your Bill" backTo="/order-history" />
        <EmptyState title="Loading bill..." />
      </CustomerLayout>
    );
  }

  if (errorMsg || !bill) {
    return (
      <CustomerLayout variant="light">
        <TopHeader title="Your Bill" backTo="/order-history" />
        <EmptyState
          title="Bill unavailable"
          description={errorMsg || 'Select a valid order from your order history.'}
          action={
            <button
              type="button"
              className="btn btn--navy"
              onClick={() => navigate('/order-history')}
            >
              Order History
            </button>
          }
        />
      </CustomerLayout>
    );
  }

  const handleDownload = () => {
    window.print();
  };

  const handleShare = async () => {
    const shareText = `Royal Stay Bill #${bill.billNo} — Total: ₹${bill.total}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Royal Stay Bill #${bill.billNo}`,
          text: shareText,
        });
        return;
      } catch {
        // user cancelled share
      }
    }
    setSharedNotice(true);
    setTimeout(() => setSharedNotice(false), 2600);
  };

  return (
    <CustomerLayout variant="light">
      <TopHeader title="Your Bill" backTo="/order-history" />

      <div className="bill-page">
        <article className="bill-card">
          <div className="bill-card__brand">
            <RoyalStayBrand size="md" tone="dark" />
          </div>

          <div className="bill-card__meta">
            <div>
              Bill No: <strong>#{bill.billNo}</strong>
            </div>
            <div>Date: {new Date(bill.dateTime).toLocaleString()}</div>
            <div>Room: Room {bill.roomNo}</div>
          </div>

          <div className="bill-table">
            <div className="bill-table__head">
              <span>Particulars</span>
              <span>Amount</span>
            </div>
            {bill.items.map((item, idx) => (
              <div key={`${item.name}-${idx}`} className="bill-table__row">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>₹{item.lineTotal}</span>
              </div>
            ))}
            <div className="bill-table__row bill-table__row--muted">
              <span>GST</span>
              <span>₹{bill.tax}</span>
            </div>
            <div className="bill-table__total">
              <strong>Total Amount</strong>
              <strong>₹{bill.total}</strong>
            </div>
            <div className="bill-table__row bill-table__row--payment">
              <span>Payment Method</span>
              <span>{bill.paymentMethod}</span>
            </div>
          </div>

          <div className="bill-status-badge">
            <span>{bill.paymentStatus}</span>
            <Check size={15} strokeWidth={3} />
          </div>

          <p className="bill-thanks">
            Thank You for Choosing Royal Stay! <span aria-hidden="true">❤️</span>
          </p>
        </article>

        {sharedNotice && (
          <div className="bill-notice" role="status">
            Bill reference copied / ready to share.
          </div>
        )}

        <div className="bill-actions">
          <button
            type="button"
            className="btn btn--navy"
            onClick={handleDownload}
          >
            <Download size={17} />
            <span>Download PDF</span>
          </button>
          <button
            type="button"
            className="btn btn--outline"
            onClick={handleShare}
          >
            <Share2 size={17} />
            <span>Share Bill</span>
          </button>
        </div>
      </div>
    </CustomerLayout>
  );
}

export default BillPage;
