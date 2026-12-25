import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ChefHat, Inbox, PackageCheck } from 'lucide-react';
import KitchenLayout from '../layouts/KitchenLayout.jsx';
import StatusColumn from '../components/StatusColumn.jsx';
import { useKitchen } from '../context/KitchenContext.jsx';
import kitchenChefs from '../assets/kitchen_chefs.jpg';
import './LiveKitchenPage.css';

function LiveKitchenPage() {
  const navigate = useNavigate();
  const { orders, updateOrderStatus } = useKitchen();

  const newOrders = orders.filter((o) => o.orderStatus === 'PLACED');
  const preparingOrders = orders.filter((o) => o.orderStatus === 'PREPARING');
  const readyOrders = orders.filter((o) => o.orderStatus === 'READY');
  const completedOrders = orders.filter((o) => o.orderStatus === 'DELIVERED');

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
          <h1 className="k-topbar__title">Live Kitchen View</h1>
        </div>
        <span className="k-live-badge">
          <span className="k-live-dot" />
          Live
        </span>
      </header>

      {/* Pipeline Bar matching Image 2 Bottom Row Screen 3 */}
      <div className="k-pipeline" aria-label="Kitchen order pipeline">
        <div className="k-pipeline__step k-pipeline__step--new">
          <span className="k-pipeline__icon">
            <Inbox size={16} />
          </span>
          <span>New ({newOrders.length})</span>
        </div>
        <div className="k-pipeline__step k-pipeline__step--preparing">
          <span className="k-pipeline__icon">
            <ChefHat size={16} />
          </span>
          <span>Preparing ({preparingOrders.length})</span>
        </div>
        <div className="k-pipeline__step k-pipeline__step--ready">
          <span className="k-pipeline__icon">
            <CheckCircle2 size={16} />
          </span>
          <span>Ready ({readyOrders.length})</span>
        </div>
        <div className="k-pipeline__step k-pipeline__step--completed">
          <span className="k-pipeline__icon">
            <PackageCheck size={16} />
          </span>
          <span>Completed ({completedOrders.length})</span>
        </div>
      </div>

      {/* Live Kitchen Hero Photo */}
      <div
        className="k-live-hero"
        style={{ backgroundImage: `url(${kitchenChefs})` }}
        role="img"
        aria-label="Royal Stay chefs cooking in the live kitchen"
      />

      {/* 4-Column Status Board (responsive: 1 col mobile → 2 col tablet → 4 col desktop) */}
      <div className="k-board-grid">
        <StatusColumn
          title="New Orders"
          count={newOrders.length}
          accentClass="status-col__head--new"
          orders={newOrders}
          onUpdateStatus={updateOrderStatus}
        />
        <StatusColumn
          title="Preparing"
          count={preparingOrders.length}
          accentClass="status-col__head--preparing"
          orders={preparingOrders}
          onUpdateStatus={updateOrderStatus}
        />
        <StatusColumn
          title="Ready"
          count={readyOrders.length}
          accentClass="status-col__head--ready"
          orders={readyOrders}
          onUpdateStatus={updateOrderStatus}
        />
        <StatusColumn
          title="Completed"
          count={completedOrders.length}
          accentClass="status-col__head--completed"
          orders={completedOrders}
          onUpdateStatus={updateOrderStatus}
        />
      </div>
    </KitchenLayout>
  );
}

export default LiveKitchenPage;
