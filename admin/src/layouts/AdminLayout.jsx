import AdminBottomNav from '../components/AdminBottomNav.jsx';

function AdminLayout({ children, showNav = true }) {
  return (
    <div className="admin-shell">
      <main className="admin-main">{children}</main>
      {showNav && <AdminBottomNav />}
    </div>
  );
}

export default AdminLayout;
