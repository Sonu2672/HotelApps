import KitchenBottomNav from '../components/KitchenBottomNav.jsx';

function KitchenLayout({ children, showNav = true }) {
  return (
    <div className="kitchen-shell">
      <main className="kitchen-main">{children}</main>
      {showNav && <KitchenBottomNav />}
    </div>
  );
}

export default KitchenLayout;
