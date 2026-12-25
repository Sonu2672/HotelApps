import OrderCard from './OrderCard.jsx';
import './StatusColumn.css';

function StatusColumn({ title, count, accentClass, orders, onUpdateStatus }) {
  return (
    <section className="status-col">
      <header className={`status-col__head ${accentClass}`}>
        <h3>{title}</h3>
        <span className="status-col__count">{count}</span>
      </header>
      <div className="status-col__body">
        {orders.length === 0 ? (
          <div className="status-col__empty">No orders here</div>
        ) : (
          orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onUpdateStatus={onUpdateStatus}
            />
          ))
        )}
      </div>
    </section>
  );
}

export default StatusColumn;
