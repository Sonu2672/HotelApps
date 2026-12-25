import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import RoyalStayBrand from '../components/RoyalStayBrand.jsx';
import { useAdmin } from '../context/AdminContext.jsx';
import hotelExterior from '../assets/hotel_exterior.jpg';

function AdminLoginPage() {
  const navigate = useNavigate();
  const { login } = useAdmin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/admin');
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
        backgroundImage: `linear-gradient(rgba(5,12,27,0.85), rgba(5,12,27,0.92)), url(${hotelExterior})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="panel" style={{ width: '100%', maxWidth: '25rem', padding: '2rem 1.5rem' }}>
        <RoyalStayBrand size="lg" />
        <p style={{ margin: 0, textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
          Admin &amp; Reception Portal
        </p>

        <form onSubmit={handleSubmit} className="form-grid" style={{ marginTop: '0.5rem' }}>
          <div className="form-field">
            <label htmlFor="admin-email">Email</label>
            <input
              id="admin-email"
              type="email"
              placeholder="admin@royalstay.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {errorMsg && (
            <div className="demo-note" role="alert" style={{ borderColor: '#ef4444', color: '#fecaca' }}>
              {errorMsg}
            </div>
          )}

          <button type="submit" className="btn btn--gold btn--full" disabled={submitting}>
            <Lock size={16} />
            <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminLoginPage;
