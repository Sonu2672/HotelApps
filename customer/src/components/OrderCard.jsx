import { Link } from 'react-router-dom';
import './OrderCard.css';

function getStatusClass(status) {
  const normalized = (status || '').toLowerCase();
  if (normalized.includes('deliver') || normalized.includes('complete')) {
    return 'status-pill--delivered';
  }
  if (normalized.includes('prepar')) {
    return 'status-pill--preparing';
  }
  if (normalized.includes('ready')) {
    return 'status-pill--ready';
  }
  return 'status-pill--placed';
}

function OrderCard({ order }) {
  const firstImage = order.items?.[0]?.image;

  return (
    <Link to={`/bill/${order.id}`} className="order-card">
      <div className="order-card__thumb">
        {firstImage ? (
          <img src={firstImage} alt={`Order ${order.id}`} />
        ) : (
          <span>🍽️</span>
        )}
      </div>
      <div className="order-card__main">
        <div className="order-card__row">
          <strong className="order-card__id">#{order.id}</strong>
          <strong className="order-card__amount">₹{order.total}</strong>
        </div>
        <div className="order-card__row order-card__row--meta">
          <span className="order-card__date">{order.dateTime}</span>
          <span className={`status-pill ${getStatusClass(order.status)}`}>
            {order.status}
          </span>
        </div>
      </div>
    </Link>
  );
}

export default OrderCard;
