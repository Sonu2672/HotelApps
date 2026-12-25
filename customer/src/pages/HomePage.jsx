import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  ArrowRight,
  ClipboardList,
  History,
  MessageSquareHeart,
  QrCode,
  ShoppingCart,
} from 'lucide-react';
import CustomerLayout from '../layouts/CustomerLayout.jsx';
import RoyalStayBrand from '../components/RoyalStayBrand.jsx';
import { useCustomer } from '../context/CustomerContext.jsx';
import hotelRoom from '../assets/hotel_room.jpg';
import foodVegThali from '../assets/food_veg_thali.jpg';
import './HomePage.css';

function HomePage() {
  const navigate = useNavigate();
  const { guestInfo, cartSummary, activeOrder } = useCustomer();

  return (
    <CustomerLayout showBottomNav>
      <div className="home-hero">
        <div
          className="home-hero__bg"
          style={{ backgroundImage: `url(${hotelRoom})` }}
        />
        <div className="home-hero__overlay" />

        <div className="home-hero__inner">
          <div className="home-header">
            <RoyalStayBrand size="sm" layout="row" />
            <div className="home-header__actions">
              <button
                type="button"
                className="top-header__action"
                onClick={() => navigate('/cart')}
                aria-label="Open cart"
              >
                <ShoppingCart size={20} />
                {cartSummary.itemCount > 0 && (
                  <span className="home-cart-count">
                    {cartSummary.itemCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                className="top-header__action"
                onClick={() => navigate('/track-order')}
                aria-label="Order updates"
              >
                <Bell size={20} />
                {activeOrder && activeOrder.status !== 'Delivered' && (
                  <span className="header-badge-dot" />
                )}
              </button>
            </div>
          </div>

          <div className="home-greeting">
            <div className="home-greeting__hi">
              Hello {guestInfo.guestName}! <span aria-hidden="true">👋</span>
            </div>
            <div className="home-greeting__room">{guestInfo.roomNumber}</div>
          </div>
        </div>
      </div>

      <div className="home-body">
        <section className="order-banner">
          <div className="order-banner__top">
            <div className="order-banner__icon">
              <QrCode size={28} color="#f4be37" />
            </div>
            <div>
              <h2 className="order-banner__title">
                Order Food from Your Room
              </h2>
              <p className="order-banner__subtitle">
                Scan QR or Browse Menu
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn btn--gold btn--full order-banner__btn"
            onClick={() => navigate('/menu')}
          >
            <span>Browse Menu</span>
            <ArrowRight size={18} />
          </button>
        </section>

        <section className="quick-access">
          <h2 className="section-heading">Quick Access</h2>
          <div className="quick-access__grid">
            <Link to="/track-order" className="quick-tile">
              <span className="quick-tile__icon">
                <ClipboardList size={22} />
              </span>
              <span className="quick-tile__label">My Orders</span>
            </Link>
            <Link to="/order-history" className="quick-tile">
              <span className="quick-tile__icon">
                <History size={22} />
              </span>
              <span className="quick-tile__label">Order History</span>
            </Link>
            <Link to="/feedback" className="quick-tile">
              <span className="quick-tile__icon">
                <MessageSquareHeart size={22} />
              </span>
              <span className="quick-tile__label">Feedback</span>
            </Link>
          </div>
        </section>

        <section className="promo-card">
          <div className="promo-card__text">
            <h3 className="promo-card__title">Enjoy Delicious Food</h3>
            <p className="promo-card__subtitle">
              in the Comfort of Your Room <span>🍽️</span>
            </p>
          </div>
          <img
            src={foodVegThali}
            alt="Royal Stay Signature Veg Thali"
            className="promo-card__image"
          />
        </section>
      </div>
    </CustomerLayout>
  );
}

export default HomePage;
