import { NavLink } from 'react-router-dom';
import { Home, ClipboardList, ChefHat, Settings } from 'lucide-react';

// Only kitchen operations navigation items.
// Food Management, Order Details/Billing/Invoicing, and Reports & Analytics are intentionally excluded.
function KitchenBottomNav() {
  return (
    <nav className="k-bottom-nav" aria-label="Kitchen navigation">
      <div className="k-bottom-nav__inner">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `k-bottom-nav__item ${isActive ? 'k-bottom-nav__item--active' : ''}`
          }
        >
          <Home size={20} />
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/orders"
          className={({ isActive }) =>
            `k-bottom-nav__item ${isActive ? 'k-bottom-nav__item--active' : ''}`
          }
        >
          <ClipboardList size={20} />
          <span>Orders</span>
        </NavLink>
        <NavLink
          to="/live"
          className={({ isActive }) =>
            `k-bottom-nav__item ${isActive ? 'k-bottom-nav__item--active' : ''}`
          }
        >
          <ChefHat size={20} />
          <span>Live View</span>
        </NavLink>
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `k-bottom-nav__item ${isActive ? 'k-bottom-nav__item--active' : ''}`
          }
        >
          <Settings size={20} />
          <span>Settings</span>
        </NavLink>
      </div>
    </nav>
  );
}

export default KitchenBottomNav;
