import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Building2,
  HelpCircle,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import KitchenLayout from '../layouts/KitchenLayout.jsx';
import RoyalStayBrand from '../components/RoyalStayBrand.jsx';

import { useKitchen } from '../context/KitchenContext.jsx';

// Operational kitchen settings only.
// No Food Management, Billing/Payment Settings, or Reports items.
function KitchenSettingsPage() {
  const navigate = useNavigate();
  const { user, logout } = useKitchen();
  const [notificationsOn, setNotificationsOn] = useState(true);

  return (
    <KitchenLayout>
      <header className="k-topbar">
        <h1 className="k-topbar__title">Settings</h1>
      </header>

      <section className="k-panel">
        <div className="k-staff-card">
          <div className="k-chef-avatar k-chef-avatar--lg">
            {(user?.firstName || 'C')[0]}
          </div>
          <div>
            <strong>{user?.fullName || 'Chef'}</strong>
            <p>{user?.email || 'Royal Stay Kitchen'}</p>
          </div>
        </div>

        <ul className="k-recent-list">
          <li className="k-recent-row">
            <Building2 size={18} color="#f4be37" />
            <div className="k-recent-info">
              <strong>Hotel Information</strong>
              <span>Royal Stay Hotel &amp; Resorts</span>
            </div>
          </li>

          <li className="k-recent-row">
            <Bell size={18} color="#3b82f6" />
            <div className="k-recent-info">
              <strong>Order Sound Alerts</strong>
              <span>Notify when new orders arrive</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={notificationsOn}
              className={`btn ${notificationsOn ? 'btn--green' : 'btn--outline'}`}
              style={{ minHeight: '2rem', padding: '0.3rem 0.75rem', fontSize: '0.75rem' }}
              onClick={() => setNotificationsOn((prev) => !prev)}
            >
              {notificationsOn ? 'On' : 'Off'}
            </button>
          </li>

          <li className="k-recent-row">
            <HelpCircle size={18} color="#94a3b8" />
            <div className="k-recent-info">
              <strong>Support &amp; Help</strong>
              <span>Contact Reception Desk (Ext. 9)</span>
            </div>
          </li>

          <li className="k-recent-row">
            <ShieldCheck size={18} color="#22c55e" />
            <div className="k-recent-info">
              <strong>Realtime Connection</strong>
              <span>Backend API &amp; Socket.IO active</span>
            </div>
          </li>
        </ul>

        <button
          type="button"
          className="btn btn--outline"
          style={{ alignSelf: 'flex-start', color: '#fca5a5', borderColor: 'rgba(239,68,68,0.4)' }}
          onClick={async () => {
            await logout();
            navigate('/login');
          }}
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>

        <div style={{ paddingTop: '0.6rem' }}>
          <RoyalStayBrand size="sm" />
          <p style={{ margin: '0.25rem 0 0', textAlign: 'center', fontSize: '0.76rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
            Your Comfort, Our Priority ♡
          </p>
        </div>
      </section>
    </KitchenLayout>
  );
}

export default KitchenSettingsPage;
