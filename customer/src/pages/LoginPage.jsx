import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Info } from 'lucide-react';
import CustomerLayout from '../layouts/CustomerLayout.jsx';
import RoyalStayBrand from '../components/RoyalStayBrand.jsx';
// import { API_URL } from '../services/api.js';
import { useCustomer } from '../context/CustomerContext.jsx';
import { API_URL } from '../services/api.js';
import hotelLobby from '../assets/hotel_lobby.jpg';
import './LoginPage.css';

function LoginPage() {
  const navigate = useNavigate();
   const { guestAccessLoading } = useCustomer();
  const [searchParams] = useSearchParams();
  const oauthError = searchParams.get('reason');

  // Real backend Passport Google OAuth 2.0 redirect
  // const handleGoogleLoginClick = () => {
  //   window.location.href = `${API_URL}/api/auth/google`;
  // };
    const handleGoogleLoginClick = () => {
    if (guestAccessLoading) return;
    window.location.href = `${API_URL}/api/auth/google`;
  };

  return (
    <CustomerLayout variant="dark">
      <div
        className="login-page"
        style={{ backgroundImage: `url(${hotelLobby})` }}
      >
        <div className="login-page__overlay" />
        <div className="login-page__inner">
          <button
            type="button"
            className="login-page__back"
            onClick={() => navigate('/')}
            aria-label="Back to welcome"
          >
            <ArrowLeft size={20} />
          </button>

          <div className="login-card">
            <RoyalStayBrand size="md" />
            <h1 className="login-card__title">Guest Sign In</h1>
            <p className="login-card__subtitle">
              Link your Google account with your active Royal Stay room QR
              access to order in-room dining securely.
            </p>

            {/* <button
              type="button"
              className="google-btn"
              onClick={handleGoogleLoginClick}
            > */}
            <button
              type="button"
              className="google-btn"
              disabled={guestAccessLoading}
              onClick={handleGoogleLoginClick}>

              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            {oauthError && (
              <div className="login-notice" role="alert">
                <Info size={16} />
                <span>{decodeURIComponent(oauthError)}</span>
              </div>
            )}

            <button
              type="button"
              className="btn btn--outline btn--full"
              onClick={() => navigate('/home')}
            >
              Return to Guest Home
            </button>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
}

export default LoginPage;
