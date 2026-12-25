import { NavLink } from 'react-router-dom';
import { Home, BedDouble, ChefHat, BarChart3, Settings } from 'lucide-react';

function AdminBottomNav() {
  return (
    <nav className="admin-bottom-nav" aria-label="Admin navigation">
      <div className="admin-bottom-nav__inner">
        <NavLink
          to="/admin"
          end
          className={({ isActive }) =>
            `admin-bottom-nav__item ${
              isActive ? 'admin-bottom-nav__item--active' : ''
            }`
          }
        >
          <Home size={20} />
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/admin/rooms"
          className={({ isActive }) =>
            `admin-bottom-nav__item ${
              isActive ? 'admin-bottom-nav__item--active' : ''
            }`
          }
        >
          <BedDouble size={20} />
          <span>Rooms</span>
        </NavLink>
        <NavLink
          to="/admin/kitchen"
          className={({ isActive }) =>
            `admin-bottom-nav__item ${
              isActive ? 'admin-bottom-nav__item--active' : ''
            }`
          }
        >
          <ChefHat size={20} />
          <span>Kitchen</span>
        </NavLink>
        <NavLink
          to="/admin/reports"
          className={({ isActive }) =>
            `admin-bottom-nav__item ${
              isActive ? 'admin-bottom-nav__item--active' : ''
            }`
          }
        >
          <BarChart3 size={20} />
          <span>Reports</span>
        </NavLink>
        <NavLink
          to="/admin/settings"
          className={({ isActive }) =>
            `admin-bottom-nav__item ${
              isActive ? 'admin-bottom-nav__item--active' : ''
            }`
          }
        >
          <Settings size={20} />
          <span>Settings</span>
        </NavLink>
      </div>
    </nav>
  );
}

export default AdminBottomNav;
