import { useState } from 'react';
import { TrendingUp } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout.jsx';

const TABS = ['Sales Report', 'Room Reports', 'Food Reports', 'Payment Reports'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DATASET = {
  'Sales Report': { total: '₹28,750', delta: '+15%', heights: [32, 42, 54, 62, 74, 88, 96] },
  'Room Reports': { total: '18 / 25 Rooms', delta: '+8%', heights: [55, 62, 58, 70, 78, 86, 72] },
  'Food Reports': { total: '48 Orders', delta: '+12%', heights: [40, 52, 48, 66, 72, 92, 80] },
  'Payment Reports': { total: '₹26,100', delta: '+10%', heights: [28, 45, 58, 60, 70, 82, 90] },
};

function AdminReportsPage() {
  const [tab, setTab] = useState('Sales Report');
  const current = DATASET[tab];

  return (
    <AdminLayout>
      <div className="subpage-header">
        <h1 className="subpage-header__title">Reports &amp; Analytics</h1>
      </div>

      <section className="panel">
        <div className="report-tabs">
          {TABS.map((name) => (
            <button
              key={name}
              type="button"
              className={`report-tab ${tab === name ? 'report-tab--active' : ''}`}
              onClick={() => setTab(name)}
            >
              {name}
            </button>
          ))}
        </div>

        <div className="panel__head">
          <div className="report-metric">
            <span className="report-metric__label">{tab}</span>
            <strong className="report-metric__value">{current.total}</strong>
            <span className="report-metric__delta">
              <TrendingUp size={14} style={{ verticalAlign: 'middle' }} /> {current.delta}
            </span>
          </div>
        </div>

        <div className="bar-chart" style={{ height: '14rem' }}>
          {current.heights.map((h, idx) => (
            <div key={DAYS[idx]} className="bar-col">
              <div className="bar-track">
                <div className="bar-fill" style={{ height: `${h}%` }} />
              </div>
              <span>{DAYS[idx]}</span>
            </div>
          ))}
        </div>
      </section>
    </AdminLayout>
  );
}

export default AdminReportsPage;
