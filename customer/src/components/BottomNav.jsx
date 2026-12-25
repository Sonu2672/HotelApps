import { NavLink } from 'react-router-dom';
import { Home, ClipboardList, User } from 'lucide-react';
import { useCustomer } from '../context/CustomerContext.jsx';

function BottomNav() {
  const { activeOrder } = useCustomer();

  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      <NavLink
        to="/home"
        className={({ isActive }) =>
          `bottom-nav__item ${isActive ? 'bottom-nav__item--active' : ''}`
        }
      >
        <Home size={20} />
        <span>Home</span>
      </NavLink>
      <NavLink
        to="/orders"
        className={({ isActive }) =>
          `bottom-nav__item ${isActive ? 'bottom-nav__item--active' : ''}`
        }
      >
        <ClipboardList size={20} />
        {activeOrder && activeOrder.status !== 'Delivered' && (
          <span className="bottom-nav__badge" aria-label="Active order">
            1
          </span>
        )}
        <span>Orders</span>
      </NavLink>
      <NavLink
        to="/profile"
        className={({ isActive }) =>
          `bottom-nav__item ${isActive ? 'bottom-nav__item--active' : ''}`
        }
      >
        <User size={20} />
        <span>Profile</span>
      </NavLink>
    </nav>
  );
}

export default BottomNav;
