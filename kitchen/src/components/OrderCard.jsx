import { Clock, MessageSquareText } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';
import './OrderCard.css';

// Matches backend controlled transition rules: PLACED -> PREPARING -> READY -> DELIVERED
const NEXT_ACTION = {
  PLACED: { label: 'Accept & Start Preparing', nextStatus: 'PREPARING', style: 'btn--gold' },
  PREPARING: { label: 'Mark Ready', nextStatus: 'READY', style: 'btn--green' },
  READY: { label: 'Mark Completed', nextStatus: 'DELIVERED', style: 'btn--purple' },
};

function OrderCard({ order, onUpdateStatus }) {
  const action = NEXT_ACTION[order.orderStatus];

  return (
    <article className="k-order-card">
      <div className="k-order-card__head">
        <div>
          <div className="k-order-card__id-row">
            <strong className="k-order-card__id">#{order.id}</strong>
            <StatusBadge status={order.status} />
          </div>
          <div className="k-order-card__meta">
            <span>Room {order.roomNumber}</span>
            <span>•</span>
            <span>{order.orderTime}</span>
          </div>
        </div>

        {order.elapsedLabel && order.orderStatus !== 'DELIVERED' && (
          <span className="k-order-timer">
            <Clock size={12} />
            <span>{order.elapsedLabel}</span>
          </span>
        )}
      </div>

      <ul className="k-order-items">
        {order.items.map((item, idx) => (
          <li key={`${item.name}-${idx}`} className="k-order-item">
            {item.image && (
              <img
                src={item.image}
                alt={item.name}
                className="k-order-item__thumb"
              />
            )}
            <span className="k-order-item__name">{item.name}</span>
            <strong className="k-order-item__qty">×{item.quantity}</strong>
          </li>
        ))}
      </ul>

      {order.specialInstructions && (
        <div className="k-order-note">
          <MessageSquareText size={14} />
          <span>{order.specialInstructions}</span>
        </div>
      )}

      {action && (
        <button
          type="button"
          className={`btn btn--full ${action.style}`}
          onClick={() => onUpdateStatus(order.orderId, action.nextStatus)}
        >
          {action.label}
        </button>
      )}
    </article>
  );
}

export default OrderCard;
