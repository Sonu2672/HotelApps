import { useNavigate } from 'react-router-dom';
import { Receipt } from 'lucide-react';
import CustomerLayout from '../layouts/CustomerLayout.jsx';
import TopHeader from '../components/TopHeader.jsx';
import OrderCard from '../components/OrderCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useCustomer } from '../context/CustomerContext.jsx';
import './OrderHistoryPage.css';

function OrderHistoryPage() {
  const navigate = useNavigate();
  const { orders } = useCustomer();

  return (
    <CustomerLayout showBottomNav>
      <TopHeader title="Order History" backTo="/home" />

      {orders.length === 0 ? (
        <EmptyState
          icon={<Receipt size={26} />}
          title="No orders yet"
          description="Your past and active room-service orders will appear here."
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
      ) : (
        <div className="history-page">
          <div className="history-list">
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        </div>
      )}
    </CustomerLayout>
  );
}

export default OrderHistoryPage;
