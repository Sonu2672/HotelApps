import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BedDouble,
  Bell,
  ChefHat,
  Clock,
  Coffee,
  ConciergeBell,
  FileText,
  IndianRupee,
  ListOrdered,
  Printer,
  QrCode,
  TrendingUp,
  UserPlus,
  Utensils,
  Zap,
} from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout.jsx';
import RoyalStayBrand from '../components/RoyalStayBrand.jsx';
import { useAdmin } from '../context/AdminContext.jsx';
import hotelExterior from '../assets/hotel_exterior.jpg';
import './DashboardPage.css';

const REPORT_TABS = ['Sales Report', 'Room Reports', 'Food Reports', 'Payment Reports'];

function statusClass(status) {
  const s = (status || '').toLowerCase();
  if (s.includes('ready')) return 'status-pill--ready';
  if (s.includes('deliver')) return 'status-pill--delivered';
  if (s.includes('progress')) return 'status-pill--progress';
  return 'status-pill--preparing';
}

function DashboardPage() {
  const navigate = useNavigate();
  const { user, metrics, rooms, kitchenOrders, recentOrders, charts, dashboardError } =
    useAdmin();
  const [activeReportTab, setActiveReportTab] = useState('Sales Report');
  const [selectedRoomNo, setSelectedRoomNo] = useState('');
  const [billNotice, setBillNotice] = useState('');

  const occupiedCount = metrics.occupiedRooms ?? rooms.filter((r) => r.status === 'Occupied').length;
  const availableCount = metrics.availableRooms ?? rooms.filter((r) => r.status === 'Available').length;
  const maintenanceCount = metrics.maintenanceRooms ?? 0;
  const totalRooms = Math.max(metrics.totalRooms ?? rooms.length, 1);
  const occupiedPct = Math.round((occupiedCount / totalRooms) * 100);

  const selectedRoom =
    rooms.find((r) => r.number === selectedRoomNo) || rooms[0] || null;
  const billTotal = selectedRoom
    ? (selectedRoom.rent || 0) +
      (selectedRoom.food || 0) +
      (selectedRoom.extra || 0) -
      (selectedRoom.discount || 0)
    : 0;

  const days = charts.labels || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const rawSeries =
    activeReportTab === 'Food Reports' ? charts.ordersByDay : charts.salesByDay;
  const maxVal = Math.max(...(rawSeries || [1]), 1);
  const heights = (rawSeries || []).map((v) => Math.max(8, Math.round((v / maxVal) * 100)));

  const handleGenerateBill = () => {
    if (!selectedRoom) return;
    setBillNotice(
      `Bill calculated from MongoDB for Room ${selectedRoom.number}: ₹${billTotal.toLocaleString('en-IN')}.`
    );
  };

  return (
    <AdminLayout>
      <header className="admin-header">
        <div className="admin-header__left">
          <RoyalStayBrand size="md" layout="stack" />
          <div className="admin-header__divider" />
          <div className="admin-header__greeting">
            <h1>
              Welcome Back, {user?.firstName || 'Admin'}! <span aria-hidden="true">👋</span>
            </h1>
            <p>Here&apos;s what&apos;s happening at your hotel today.</p>
          </div>
        </div>
        <div className="admin-header__right">
          <button
            type="button"
            className="admin-bell-btn"
            aria-label="Notifications"
            onClick={() => navigate('/admin/kitchen')}
          >
            <Bell size={20} />
            <span className="admin-bell-badge">{metrics.pendingOrders || 0}</span>
          </button>
          <button
            type="button"
            className="admin-avatar"
            onClick={() => navigate('/admin/settings')}
            aria-label="Admin profile"
          >
            {(user?.firstName || 'A')[0]}
          </button>
        </div>
      </header>

      {dashboardError && (
        <div className="demo-note" role="alert" style={{ borderColor: '#ef4444', color: '#fecaca' }}>
          {dashboardError}
        </div>
      )}

      <section className="kpi-grid" aria-label="Key metrics">
        <article className="kpi-card kpi-card--blue">
          <div className="kpi-card__icon">
            <BedDouble size={20} />
          </div>
          <div>
            <div className="kpi-card__label">Total Orders</div>
            <div className="kpi-card__value">{metrics.totalOrders ?? 0}</div>
          </div>
        </article>

        <article className="kpi-card kpi-card--green">
          <div className="kpi-card__icon">
            <IndianRupee size={20} />
          </div>
          <div>
            <div className="kpi-card__label">Total Sales</div>
            <div className="kpi-card__value">
              ₹{(metrics.totalSales ?? 0).toLocaleString('en-IN')}
            </div>
          </div>
        </article>

        <article className="kpi-card kpi-card--purple">
          <div className="kpi-card__icon">
            <BedDouble size={20} />
          </div>
          <div>
            <div className="kpi-card__label">Rooms Occupied</div>
            <div className="kpi-card__value">
              {occupiedCount} / {metrics.totalRooms ?? rooms.length}
            </div>
            <div className="kpi-card__trend">{occupiedPct}%</div>
          </div>
        </article>

        <article className="kpi-card kpi-card--orange">
          <div className="kpi-card__icon">
            <Clock size={20} />
          </div>
          <div>
            <div className="kpi-card__label">Pending Orders</div>
            <div className="kpi-card__value">{metrics.pendingOrders ?? 0}</div>
          </div>
        </article>
      </section>

      <section className="dash-row dash-row--2">
        <article className="panel">
          <div className="panel__head">
            <h2 className="panel__title">
              <BarChart3 size={18} />
              <span>Revenue Overview</span>
            </h2>
            <span className="pill-select">This Week</span>
          </div>

          <div className="bar-chart" style={{ height: '9.5rem', paddingTop: '0.5rem' }} aria-label="Weekly revenue bar chart">
            {heights.map((h, idx) => (
              <div key={days[idx]} className="bar-col">
                <div className="bar-track">
                  <div className="bar-fill" style={{ height: `${h}%` }} />
                </div>
                <span>{days[idx]}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="panel__head">
            <h2 className="panel__title">
              <ChefHat size={18} />
              <span>Kitchen Orders</span>
            </h2>
            <Link to="/admin/kitchen" className="panel__link">
              View All →
            </Link>
          </div>

          <ul className="order-mini-list">
            {kitchenOrders.length === 0 ? (
              <li style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                No orders yet.
              </li>
            ) : (
              kitchenOrders.map((order, idx) => (
                <li key={order.id} className="order-mini-row">
                  <span
                    className={`order-mini-icon order-mini-icon--${
                      idx === 1 ? 'cup' : idx === 2 ? 'cloche' : 'utensils'
                    }`}
                  >
                    {idx === 1 ? (
                      <Coffee size={16} />
                    ) : idx === 2 ? (
                      <ConciergeBell size={16} />
                    ) : (
                      <Utensils size={16} />
                    )}
                  </span>
                  <strong className="order-mini-id">#{order.id}</strong>
                  <span className="order-mini-room">{order.room}</span>
                  <span className={`status-pill ${statusClass(order.status)}`}>
                    {order.status}
                  </span>
                </li>
              ))
            )}
          </ul>
        </article>
      </section>

      <section className="dash-row dash-row--actions">
        <div>
          <h2 className="quick-heading">
            <Zap size={17} color="#f4be37" fill="#f4be37" />
            <span>Quick Actions</span>
          </h2>
          <div className="quick-actions-grid">
            <button
              type="button"
              className="action-tile action-tile--blue"
              onClick={() => navigate('/admin/booking')}
            >
              <UserPlus size={22} />
              <span>New Booking</span>
            </button>
            <button
              type="button"
              className="action-tile action-tile--green"
              onClick={() => navigate('/admin/rooms')}
            >
              <BedDouble size={22} />
              <span>Add Room</span>
            </button>
            <button
              type="button"
              className="action-tile action-tile--purple"
              onClick={() => navigate('/admin/reports')}
            >
              <BarChart3 size={22} />
              <span>View Reports</span>
            </button>
            <button
              type="button"
              className="action-tile action-tile--orange"
              onClick={() => navigate('/admin/booking/qr')}
            >
              <QrCode size={22} />
              <span>Generate QR</span>
            </button>
          </div>
        </div>

        <div
          className="hotel-banner"
          style={{ backgroundImage: `url(${hotelExterior})` }}
        >
          <div className="hotel-banner__overlay" />
          <div className="hotel-banner__content">
            <RoyalStayBrand size="sm" />
            <p className="hotel-banner__tagline">Luxury • Comfort • Care</p>
          </div>
        </div>
      </section>

      <section className="dash-row dash-row--2">
        <article className="panel">
          <div className="panel__head">
            <h2 className="panel__title">
              <TrendingUp size={18} color="#f4be37" />
              <span>Reports &amp; Analytics</span>
            </h2>
            <Link to="/admin/reports" className="panel__link">
              View All →
            </Link>
          </div>

          <div className="report-tabs">
            {REPORT_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                className={`report-tab ${
                  activeReportTab === tab ? 'report-tab--active' : ''
                }`}
                onClick={() => setActiveReportTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="report-body">
            <div className="report-metric">
              <span className="report-metric__label">{activeReportTab}</span>
              <strong className="report-metric__value">
                {activeReportTab === 'Food Reports'
                  ? `${metrics.totalOrders ?? 0} Orders`
                  : activeReportTab === 'Room Reports'
                  ? `${occupiedCount} / ${metrics.totalRooms ?? rooms.length}`
                  : `₹${(metrics.totalSales ?? 0).toLocaleString('en-IN')}`}
              </strong>
            </div>
            <div className="bar-chart" aria-label="Weekly bar chart">
              {heights.map((h, idx) => (
                <div key={days[idx]} className="bar-col">
                  <div className="bar-track">
                    <div className="bar-fill" style={{ height: `${h}%` }} />
                  </div>
                  <span>{days[idx]}</span>
                </div>
              ))}
            </div>
          </div>
        </article>

        <article className="panel">
          <div className="panel__head">
            <h2 className="panel__title">
              <FileText size={18} />
              <span>Billing &amp; Invoicing</span>
            </h2>
          </div>

          <div className="form-field">
            <label htmlFor="billing-room">Select Room</label>
            <select
              id="billing-room"
              value={selectedRoom?.number || ''}
              onChange={(e) => {
                setSelectedRoomNo(e.target.value);
                setBillNotice('');
              }}
            >
              {rooms.map((room) => (
                <option key={room.number} value={room.number}>
                  Room {room.number} — {room.type}
                </option>
              ))}
            </select>
          </div>

          <div className="bill-lines">
            <div className="bill-line">
              <span>• Room Rent</span>
              <span>₹{(selectedRoom?.rent || 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="bill-line">
              <span>• Food Orders</span>
              <span>₹{(selectedRoom?.food || 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="bill-line bill-line--total">
              <strong>Total Amount</strong>
              <strong>₹{billTotal.toLocaleString('en-IN')}</strong>
            </div>
          </div>

          {billNotice && (
            <div className="demo-note" role="status">
              {billNotice}
            </div>
          )}

          <div className="bill-btn-row">
            <button type="button" className="btn btn--blue" onClick={handleGenerateBill}>
              <FileText size={16} />
              <span>Generate Bill</span>
            </button>
            <button type="button" className="btn btn--outline" onClick={() => window.print()}>
              <Printer size={16} />
              <span>Print Bill</span>
            </button>
          </div>
        </article>
      </section>

      <section className="dash-row dash-row--2">
        <article className="panel">
          <div className="panel__head">
            <h2 className="panel__title">
              <ListOrdered size={18} />
              <span>Recent Orders</span>
            </h2>
            <Link to="/admin/kitchen" className="panel__link">
              View All →
            </Link>
          </div>

          <ul className="order-mini-list">
            {recentOrders.length === 0 ? (
              <li style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                No orders recorded yet.
              </li>
            ) : (
              recentOrders.slice(0, 3).map((order) => (
                <li key={order.id} className="order-mini-row">
                  {order.image && (
                    <img src={order.image} alt={order.id} className="order-mini-thumb" />
                  )}
                  <strong className="order-mini-id">#{order.id}</strong>
                  <span className="order-mini-room">{order.room}</span>
                  <span className={`status-pill ${statusClass(order.status)}`}>
                    {order.status}
                  </span>
                </li>
              ))
            )}
          </ul>
        </article>

        <article className="panel">
          <div className="panel__head">
            <h2 className="panel__title">
              <BedDouble size={18} />
              <span>Rooms Status</span>
            </h2>
          </div>

          <div className="donut-wrap">
            <div
              className="donut-ring"
              style={{
                background: `conic-gradient(#22c55e 0% ${occupiedPct}%, #2563eb ${occupiedPct}% 100%)`,
              }}
            >
              <div className="donut-hole">
                <strong>{occupiedPct}%</strong>
                <span>Occupied</span>
              </div>
            </div>

            <ul className="donut-legend">
              <li>
                <span className="legend-dot legend-dot--green" />
                <span>Occupied</span>
                <strong>{occupiedCount}</strong>
              </li>
              <li>
                <span className="legend-dot legend-dot--blue" />
                <span>Available</span>
                <strong>{availableCount}</strong>
              </li>
              <li>
                <span className="legend-dot legend-dot--purple" />
                <span>Maintenance</span>
                <strong>{maintenanceCount}</strong>
              </li>
            </ul>
          </div>
        </article>
      </section>
    </AdminLayout>
  );
}

export default DashboardPage;
