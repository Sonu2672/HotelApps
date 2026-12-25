import BottomNav from '../components/BottomNav.jsx';

function CustomerLayout({ children, showBottomNav = false, variant = 'default' }) {
  const shellModifier =
    variant === 'light'
      ? 'customer-shell--light'
      : variant === 'dark'
      ? 'customer-shell--dark'
      : '';

  return (
    <div className="customer-viewport">
      <div className={`customer-shell ${shellModifier}`}>
        <div
          className={`customer-content ${
            showBottomNav ? 'customer-content--padded-bottom' : ''
          }`}
        >
          {children}
        </div>
        {showBottomNav && <BottomNav />}
      </div>
    </div>
  );
}

export default CustomerLayout;
