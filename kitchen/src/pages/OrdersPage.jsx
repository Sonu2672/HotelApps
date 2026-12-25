import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import KitchenLayout from '../layouts/KitchenLayout.jsx';
import OrderCard from '../components/OrderCard.jsx';
import { useKitchen } from '../context/KitchenContext.jsx';
import './OrdersPage.css';

const FILTERS = ['All', 'New', 'Preparing', 'Ready', 'Completed'];

function OrdersPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialFilter = searchParams.get('status') || 'All';
  const { orders, counts, updateOrderStatus, ordersError } = useKitchen();
  const [activeFilter, setActiveFilter] = useState(
    FILTERS.includes(initialFilter) ? initialFilter : 'All'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [actionError, setActionError] = useState('');

  const handleStatusUpdate = async (orderId, nextStatus) => {
    setActionError('');
    try {
      await updateOrderStatus(orderId, nextStatus);
    } catch (err) {
      setActionError(err.message || 'Unable to update order status.');
    }
  };

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesTab = activeFilter === 'All' || order.status === activeFilter;
      const matchesSearch =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.roomNumber.toLowerCase().includes(q) ||
        order.items.some((item) => item.name.toLowerCase().includes(q));
      return matchesTab && matchesSearch;
    });
  }, [orders, activeFilter, searchQuery]);

  const tabCount = (tab) => {
    if (tab === 'All') return counts.total;
    if (tab === 'New') return counts.new;
    if (tab === 'Preparing') return counts.preparing;
    if (tab === 'Ready') return counts.ready;
    return counts.completed;
  };

  return (
    <KitchenLayout>
      <header className="k-topbar">
        <div className="k-topbar__left">
          <button
            type="button"
            className="k-icon-btn"
            onClick={() => navigate('/')}
            aria-label="Back to dashboard"
          >
            <ArrowLeft size={18} />
          </button>
          <h1 className="k-topbar__title">Orders Management</h1>
        </div>
        <span className="k-live-badge">
          <span className="k-live-dot" />
          Live
        </span>
      </header>

      <div className="k-search">
        <Search size={18} className="k-search__icon" />
        <input
          type="search"
          className="k-search__input"
          placeholder="Search orders, room number, or dish..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search kitchen orders"
        />
      </div>

      <div className="k-filter-tabs" role="tablist" aria-label="Order status filters">
        {FILTERS.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeFilter === tab}
            className={`k-filter-tab ${
              activeFilter === tab ? 'k-filter-tab--active' : ''
            }`}
            onClick={() => setActiveFilter(tab)}
          >
            {tab} ({tabCount(tab)})
          </button>
        ))}
      </div>

      {(ordersError || actionError) && (
        <div className="k-demo-note" role="alert" style={{ borderColor: '#ef4444', color: '#fecaca' }}>
          {actionError || ordersError}
        </div>
      )}

      {filteredOrders.length === 0 ? (
        <div className="k-panel" style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
          No matching kitchen orders found.
        </div>
      ) : (
        <div className="k-orders-grid">
          {filteredOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onUpdateStatus={handleStatusUpdate}
            />
          ))}
        </div>
      )}
    </KitchenLayout>
  );
}

export default OrdersPage;
