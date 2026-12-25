import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import RoyalStayBrand from '../components/RoyalStayBrand.jsx';
import { useKitchen } from '../context/KitchenContext.jsx';
import kitchenChefs from '../assets/kitchen_chefs.jpg';

function KitchenLoginPage() {
  const navigate = useNavigate();
  const { login } = useKitchen();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      await login(username.trim(), password);
      navigate('/');
    } catch (err) {
      setErrorMsg(err.message || 'Invalid credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        backgroundImage: `linear-gradient(rgba(5,12,27,0.85), rgba(5,12,27,0.92)), url(${kitchenChefs})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="k-panel" style={{ width: '100%', maxWidth: '24rem', padding: '2rem 1.5rem' }}>
        <RoyalStayBrand size="lg" />
        <p style={{ margin: 0, textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
          Kitchen Staff Portal
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div className="k-form-field">
            <label htmlFor="kitchen-user">Email</label>
            <input
              id="kitchen-user"
              type="email"
              placeholder="kitchen@royalstay.com"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="k-form-field">
            <label htmlFor="kitchen-pass">Password</label>
            <input
              id="kitchen-pass"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {errorMsg && (
            <div className="k-demo-note" role="alert" style={{ borderColor: '#ef4444', color: '#fecaca' }}>
              {errorMsg}
            </div>
          )}

          <button type="submit" className="btn btn--gold btn--full" disabled={submitting}>
            <Lock size={16} />
            <span>{submitting ? 'Signing In...' : 'Login'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export default KitchenLoginPage;
