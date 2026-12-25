import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BedDouble,
  ChevronRight,
  ClipboardList,
  HelpCircle,
  History,
  Info,
  LogOut,
  MessageSquareHeart,
  User,
} from 'lucide-react';
import CustomerLayout from '../layouts/CustomerLayout.jsx';
import TopHeader from '../components/TopHeader.jsx';
import { useCustomer } from '../context/CustomerContext.jsx';
import './ProfilePage.css';

function ProfilePage() {
  const navigate = useNavigate();
  const { guestInfo, logout } = useCustomer();
  const [infoModal, setInfoModal] = useState(null);

  const items = [
    {
      label: 'My Orders',
      icon: ClipboardList,
      action: () => navigate('/track-order'),
    },
    {
      label: 'Order History',
      icon: History,
      action: () => navigate('/order-history'),
    },
    {
      label: 'Feedback',
      icon: MessageSquareHeart,
      action: () => navigate('/feedback'),
    },
    {
      label: 'Room Details',
      icon: BedDouble,
      action: () =>
        setInfoModal({
          title: 'Room Details',
          body: `${guestInfo.roomNumber} — ${guestInfo.roomType}\nCheck-in: ${guestInfo.checkIn}\nCheck-out: ${guestInfo.checkOut}`,
        }),
    },
    {
      label: 'Help & Support',
      icon: HelpCircle,
      action: () =>
        setInfoModal({
          title: 'Help & Support',
          body: 'Dial 9 from your room intercom to reach Royal Stay Reception or Room Service Desk 24×7.',
        }),
    },
    {
      label: 'About Us',
      icon: Info,
      action: () =>
        setInfoModal({
          title: 'Royal Stay Hotel & Resorts',
          body: 'Your Comfort, Our Priority. Enjoy freshly prepared in-room dining straight from our kitchen.',
        }),
    },
  ];

  return (
    <CustomerLayout variant="light" showBottomNav>
      <TopHeader title="My Profile" backTo="/home" />

      <div className="profile-page">
        <div className="profile-hero">
          <div className="profile-avatar">
            <User size={40} color="#0a162b" />
          </div>
          <h2 className="profile-room">{guestInfo.roomNumber}</h2>
          <p className="profile-role">{guestInfo.guestName}</p>
        </div>

        <ul className="profile-menu">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.label}>
                <button
                  type="button"
                  className="profile-menu__row"
                  onClick={item.action}
                >
                  <span className="profile-menu__left">
                    <Icon size={19} />
                    <span>{item.label}</span>
                  </span>
                  <ChevronRight size={18} color="#94a3b8" />
                </button>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              className="profile-menu__row profile-menu__row--danger"
              onClick={async () => {
                await logout();
                navigate('/login');
              }}
            >
              <span className="profile-menu__left">
                <LogOut size={19} />
                <span>Logout / Sign In</span>
              </span>
              <ChevronRight size={18} />
            </button>
          </li>
        </ul>

        {infoModal && (
          <div
            className="info-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={infoModal.title}
          >
            <div className="info-modal">
              <h3>{infoModal.title}</h3>
              <p>{infoModal.body}</p>
              <button
                type="button"
                className="btn btn--navy btn--full"
                onClick={() => setInfoModal(null)}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </CustomerLayout>
  );
}

export default ProfilePage;
