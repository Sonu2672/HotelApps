import { useNavigate } from 'react-router-dom';
import { Bell, Building2, LogOut, ShieldCheck } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout.jsx';
import RoyalStayBrand from '../components/RoyalStayBrand.jsx';

import { useAdmin } from '../context/AdminContext.jsx';

function AdminSettingsPage() {
  const navigate = useNavigate();
  const { user, logout } = useAdmin();

  return (
    <AdminLayout>
      <div className="subpage-header">
        <h1 className="subpage-header__title">Settings</h1>
      </div>

      <section className="panel" style={{ gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
          <div className="admin-avatar" style={{ width: '3.4rem', height: '3.4rem', fontSize: '1.25rem' }}>
            {(user?.firstName || 'A')[0]}
          </div>
          <div>
            <strong style={{ fontSize: '1.05rem' }}>{user?.fullName || 'Admin'}</strong>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {user?.email || 'Royal Stay Administrator'}
            </div>
          </div>
        </div>

        <ul className="order-mini-list">
          <li className="order-mini-row">
            <Building2 size={18} color="#f4be37" />
            <span className="order-mini-room" style={{ color: 'var(--text-light)' }}>
              Hotel Information — Royal Stay Hotel &amp; Resorts
            </span>
          </li>
          <li className="order-mini-row">
            <Bell size={18} color="#3b82f6" />
            <span className="order-mini-room" style={{ color: 'var(--text-light)' }}>
              Order &amp; Booking Alerts
            </span>
            <span className="status-pill status-pill--ready">On</span>
          </li>
          <li className="order-mini-row">
            <ShieldCheck size={18} color="#22c55e" />
            <span className="order-mini-room" style={{ color: 'var(--text-light)' }}>
              Backend Connection
            </span>
            <span className="status-pill status-pill--ready">Connected</span>
          </li>
        </ul>

        <button
          type="button"
          className="btn btn--outline"
          style={{ alignSelf: 'flex-start', color: '#fca5a5', borderColor: 'rgba(239,68,68,0.4)' }}
          onClick={async () => {
            await logout();
            navigate('/admin/login');
          }}
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>

        <div style={{ paddingTop: '0.5rem' }}>
          <RoyalStayBrand size="sm" />
        </div>
      </section>
    </AdminLayout>
  );
}

export default AdminSettingsPage;
