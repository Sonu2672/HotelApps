import { useNavigate } from 'react-router-dom';
import { QrCode } from 'lucide-react';
import CustomerLayout from '../layouts/CustomerLayout.jsx';
import RoyalStayBrand from '../components/RoyalStayBrand.jsx';
import hotelLobby from '../assets/hotel_lobby.jpg';
import './WelcomePage.css';
// import QrScannerPage from './pages/QrScannerPage.jsx';

function WelcomePage() {
  const navigate = useNavigate();

  return (
    <CustomerLayout variant="dark">
      <section
        className="welcome-hero"
        style={{ backgroundImage: `url(${hotelLobby})` }}
      >
        <div className="welcome-hero__overlay" />
        <div className="welcome-hero__content">
          <div className="welcome-hero__brand">
            <RoyalStayBrand size="lg" />
            <p className="welcome-hero__tagline">
              Your Comfort,
              <br />
              Our Priority <span aria-hidden="true">♡</span>
            </p>
          </div>

          <div className="welcome-hero__footer">
            {/* <button
              type="button"
              className="btn btn--gold btn--full welcome-hero__cta"
              onClick={() => navigate('/home')}
            >
              <QrCode size={22} />
              <span>Scan Menu QR</span>
             
            </button> */}

            <button
  type="button"
  className="btn btn--gold btn--full welcome-hero__cta"
  onClick={() => navigate('/qr-scanner')}
>
  <QrCode size={22} />
  <span>Scan Menu QR</span>
</button>

            {/* <button
              type="button"
              className="welcome-hero__login-link"
              onClick={() => navigate('/login')}
            >
              Continue with Google
            </button> */}

            <div className="welcome-hero__meta">Room Service • Dine-In</div>
          </div>
        </div>
      </section>
    </CustomerLayout>
  );
}

export default WelcomePage;
