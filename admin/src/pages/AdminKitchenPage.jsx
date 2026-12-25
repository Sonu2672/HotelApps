import { ChefHat, Coffee, ConciergeBell, Utensils } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout.jsx';
import { useAdmin } from '../context/AdminContext.jsx';

function statusClass(status) {
  const s = status.toLowerCase();
  if (s.includes('ready')) return 'status-pill--ready';
  if (s.includes('deliver')) return 'status-pill--delivered';
  if (s.includes('progress')) return 'status-pill--progress';
  return 'status-pill--preparing';
}

function AdminKitchenPage() {
  const { kitchenOrders, recentOrders } = useAdmin();

  return (
    <AdminLayout>
      <div className="subpage-header">
        <h1 className="subpage-header__title">Kitchen Orders Overview</h1>
        <span className="status-pill status-pill--ready">Live View</span>
      </div>

      <section className="panel">
        <h2 className="panel__title">
          <ChefHat size={18} color="#f4be37" />
          <span>Active Kitchen Queue</span>
        </h2>
        <ul className="order-mini-list">
          {kitchenOrders.map((order) => (
            <li key={order.id} className="order-mini-row">
              <span className={`order-mini-icon order-mini-icon--${order.iconType}`}>
                {order.iconType === 'cup' ? (
                  <Coffee size={16} />
                ) : order.iconType === 'cloche' ? (
                  <ConciergeBell size={16} />
                ) : (
                  <Utensils size={16} />
                )}
              </span>
              <strong className="order-mini-id">#{order.id}</strong>
              <span className="order-mini-room">{order.room}</span>
              <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                ₹{order.amount}
              </span>
              <span className={`status-pill ${statusClass(order.status)}`}>
                {order.status}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <h2 className="panel__title">Recent Orders</h2>
        <ul className="order-mini-list">
          {recentOrders.map((order) => (
            <li key={order.id} className="order-mini-row">
              <img src={order.image} alt={order.id} className="order-mini-thumb" />
              <strong className="order-mini-id">#{order.id}</strong>
              <span className="order-mini-room">{order.room}</span>
              <span className={`status-pill ${statusClass(order.status)}`}>
                {order.status}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </AdminLayout>
  );
}

export default AdminKitchenPage;
