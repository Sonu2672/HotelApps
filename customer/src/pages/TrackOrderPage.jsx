import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, UtensilsCrossed } from 'lucide-react';
import CustomerLayout from '../layouts/CustomerLayout.jsx';
import TopHeader from '../components/TopHeader.jsx';
import StatusTimeline from '../components/StatusTimeline.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useCustomer } from '../context/CustomerContext.jsx';
import './TrackOrderPage.css';

function TrackOrderPage() {
  const navigate = useNavigate();
  const { activeOrder, refreshOrders, ordersLoading } = useCustomer();

  useEffect(() => {
    refreshOrders();
  }, [refreshOrders]);

  if (ordersLoading && !activeOrder) {
    return (
      <CustomerLayout variant="light" showBottomNav>
        <TopHeader title="Track Your Order" backTo="/home" />
        <EmptyState title="Loading order status..." />
      </CustomerLayout>
    );
  }

  if (!activeOrder) {
    return (
      <CustomerLayout variant="light" showBottomNav>
        <TopHeader title="Track Your Order" backTo="/home" />
        <EmptyState
          icon={<UtensilsCrossed size={26} />}
          title="No active order"
          description="Place an order from the menu to track its live kitchen progress."
          action={
            <button
              type="button"
              className="btn btn--gold"
              onClick={() => navigate('/menu')}
            >
              Browse Menu
            </button>
          }
        />
      </CustomerLayout>
    );
  }

  const firstImage = activeOrder.items?.[0]?.image;
  const isDelivered = activeOrder.orderStatus === 'DELIVERED';

  return (
    <CustomerLayout variant="light" showBottomNav>
      <TopHeader title="Track Your Order" backTo="/home" />

      <div className="track-page">
        <div className="track-order-card">
          <div className="track-order-card__thumb">
            {firstImage ? (
              <img src={firstImage} alt={`Order ${activeOrder.id}`} />
            ) : (
              <UtensilsCrossed size={22} />
            )}
          </div>
          <div className="track-order-card__meta">
            <strong>Order #{activeOrder.id}</strong>
            <span>
              Placed at {activeOrder.placedAt} • {activeOrder.roomNumber}
            </span>
          </div>
        </div>

        <div className="track-timeline-wrap">
          <StatusTimeline
            currentStatus={activeOrder.status}
            timestamps={activeOrder.timestamps}
          />
        </div>

        <div className="eta-card">
          <div className="eta-card__icon">
            <Clock size={26} />
          </div>
          <div className="eta-card__text">
            <span>{isDelivered ? 'Order Status' : 'Estimated Time'}</span>
            <strong>
              {isDelivered
                ? 'Delivered!'
                : `~ ${activeOrder.estimatedMinutes || 10} min`}
            </strong>
          </div>
        </div>

        <div className="track-actions">
          <button
            type="button"
            className="btn btn--navy btn--full"
            onClick={() => navigate(`/bill/${activeOrder.id}`)}
          >
            View Bill
          </button>
        </div>
      </div>
    </CustomerLayout>
  );
}

export default TrackOrderPage;
