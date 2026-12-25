import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  ChefHat,
  Truck,
  Utensils,
} from 'lucide-react';
import KitchenLayout from '../layouts/KitchenLayout.jsx';
import RoyalStayBrand from '../components/RoyalStayBrand.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useKitchen } from '../context/KitchenContext.jsx';
import kitchenChefs from '../assets/kitchen_chefs.jpg';
import './KitchenDashboardPage.css';

function KitchenDashboardPage() {
  const navigate = useNavigate();
  const { orders, counts } = useKitchen();

  const recentOrders = orders.slice(0, 4);

  const totalActive = Math.max(counts.total, 1);
  const onTimePct = Math.round(((counts.ready + counts.completed) / totalActive) * 100);
  const inProgressPct = Math.round((counts.inProgress / totalActive) * 100);
  const pendingPct = Math.max(0, 100 - onTimePct - inProgressPct);

  return (
    <KitchenLayout>
      {/* Top Bar matching Image 2 Top Row Screen 1 */}
      <header className="k-topbar">
        <RoyalStayBrand size="sm" layout="row" />
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <button
            type="button"
            className="k-icon-btn"
            aria-label="New order alerts"
            onClick={() => navigate('/orders')}
          >
            <Bell size={18} />
            {counts.new > 0 && <span className="k-bell-dot" />}
          </button>
          <button
            type="button"
            className="k-chef-avatar"
            onClick={() => navigate('/settings')}
            aria-label="Chef settings"
          >
            CR
          </button>
        </div>
      </header>

      {/* Chef Greeting Banner */}
      <section
        className="k-welcome-banner"
        style={{ backgroundImage: `url(${kitchenChefs})` }}
      >
        <div className="k-welcome-banner__overlay" />
        <div className="k-welcome-banner__content">
          <h1>
            Welcome Back, Chef Ramesh! <span aria-hidden="true">👨‍🍳</span>
          </h1>
          <p>Let&apos;s keep the orders moving...</p>
        </div>
      </section>

      {/* 4 Gradient Operational KPI Cards (2×2 mobile, 4×1 desktop) */}
      <section className="k-kpi-grid" aria-label="Order status summary">
        <button
          type="button"
          className="k-kpi-card k-kpi-card--orange"
          onClick={() => navigate('/orders?status=New')}
        >
          <Utensils size={24} />
          <div className="k-kpi-card__text">
            <span>New Orders</span>
            <strong>{counts.new}</strong>
          </div>
        </button>

        <button
          type="button"
          className="k-kpi-card k-kpi-card--blue"
          onClick={() => navigate('/orders?status=Preparing')}
        >
          <ChefHat size={24} />
          <div className="k-kpi-card__text">
            <span>In Progress</span>
            <strong>{counts.inProgress}</strong>
          </div>
        </button>

        <button
          type="button"
          className="k-kpi-card k-kpi-card--green"
          onClick={() => navigate('/orders?status=Ready')}
        >
          <CheckCircle2 size={24} />
          <div className="k-kpi-card__text">
            <span>Ready</span>
            <strong>{counts.ready}</strong>
          </div>
        </button>

        <button
          type="button"
          className="k-kpi-card k-kpi-card--purple"
          onClick={() => navigate('/orders?status=Completed')}
        >
          <Truck size={24} />
          <div className="k-kpi-card__text">
            <span>Completed</span>
            <strong>{counts.completed}</strong>
          </div>
        </button>
      </section>

      {/* Operational Order Status Overview (NOT Reports/Sales Analytics) */}
      <section className="k-dash-grid">
        <article className="k-panel">
          <div className="k-panel__head">
            <h2 className="k-panel__title">Today&apos;s Kitchen Overview</h2>
            <span className="k-live-badge">
              <span className="k-live-dot" />
              Live
            </span>
          </div>

          <div className="k-donut-row">
            <div
              className="k-donut"
              style={{
                background: `conic-gradient(#22c55e 0% ${onTimePct}%, #f59e0b ${onTimePct}% ${
                  onTimePct + inProgressPct
                }%, #6366f1 ${onTimePct + inProgressPct}% 100%)`,
              }}
            >
              <div className="k-donut__hole">
                <strong>{onTimePct}%</strong>
                <span>Done</span>
              </div>
            </div>
            <ul className="k-legend">
              <li>
                <span className="k-dot k-dot--green" />
                <span>Ready / Completed</span>
                <strong>{onTimePct}%</strong>
              </li>
              <li>
                <span className="k-dot k-dot--amber" />
                <span>Preparing</span>
                <strong>{inProgressPct}%</strong>
              </li>
              <li>
                <span className="k-dot k-dot--indigo" />
                <span>New / Pending</span>
                <strong>{pendingPct}%</strong>
              </li>
            </ul>
          </div>
        </article>

        <article className="k-panel">
          <div className="k-panel__head">
            <h2 className="k-panel__title">Chef on Duty</h2>
            <span className="k-live-badge">
              <span className="k-live-dot" />
              Online
            </span>
          </div>
          <div className="k-staff-card">
            <div className="k-chef-avatar k-chef-avatar--lg">CR</div>
            <div>
              <strong>Chef Ramesh</strong>
              <p>Head Chef • Main Kitchen</p>
            </div>
          </div>
        </article>
      </section>

      {/* Recent Orders (NO links to Order Details/Billing/Invoicing) */}
      <section className="k-panel">
        <div className="k-panel__head">
          <h2 className="k-panel__title">Recent Orders</h2>
          <Link to="/orders" className="k-view-all">
            View All →
          </Link>
        </div>

        <ul className="k-recent-list">
          {recentOrders.map((order) => (
            <li key={order.id} className="k-recent-row">
              <img
                src={order.items[0]?.image}
                alt={order.id}
                className="k-recent-thumb"
              />
              <div className="k-recent-info">
                <strong>#{order.id}</strong>
                <span>
                  Room {order.roomNumber} • {order.orderTime}
                </span>
              </div>
              <StatusBadge status={order.status} />
            </li>
          ))}
        </ul>
      </section>
    </KitchenLayout>
  );
}

export default KitchenDashboardPage;
