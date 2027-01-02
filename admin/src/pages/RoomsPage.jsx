import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BedDouble, Plus, QrCode, UserPlus } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout.jsx';
import { useAdmin } from '../context/AdminContext.jsx';

function RoomsPage() {
  const navigate = useNavigate();
  // const { rooms, addRoom, setStayInfo } = useAdmin();

  const {
  rooms,
  addRoom,
  setStayInfo,
  reissueBookingQr,
} = useAdmin();
  const [showAdd, setShowAdd] = useState(false);
  const [number, setNumber] = useState('');
  const [type, setType] = useState('Deluxe Room');
  const [rent, setRent] = useState('1500');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!number.trim()) return;
    addRoom({
      number: number.trim(),
      type,
      status: 'Available',
      rent: Number(rent) || 1500,
      food: 0,
      extra: 0,
      discount: 0,
    });
    setNumber('');
    setShowAdd(false);
  };

  return (
    <AdminLayout>
      <div className="subpage-header">
        <h1 className="subpage-header__title">Rooms &amp; Bookings</h1>
        <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn--outline"
            onClick={() => setShowAdd((s) => !s)}
          >
            <Plus size={16} />
            <span>Add Room</span>
          </button>
          <button
            type="button"
            className="btn btn--gold"
            onClick={() => navigate('/admin/booking')}
          >
            <UserPlus size={16} />
            <span>New Booking</span>
          </button>
        </div>
      </div>

      {showAdd && (
        <form className="panel" onSubmit={handleAdd}>
          <h2 className="panel__title">Add New Room</h2>
          <div className="form-grid form-grid--2">
            <div className="form-field">
              <label htmlFor="new-room-no">Room Number</label>
              <input
                id="new-room-no"
                type="text"
                placeholder="e.g. 301"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="new-room-type">Room Type</label>
              <select
                id="new-room-type"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option>Deluxe Room</option>
                <option>Deluxe Suite</option>
                <option>Executive Room</option>
                <option>Royal Suite</option>
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="new-room-rent">Daily Rent (₹)</label>
              <input
                id="new-room-rent"
                type="number"
                value={rent}
                onChange={(e) => setRent(e.target.value)}
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.55rem' }}>
            <button type="submit" className="btn btn--blue">Save Room</button>
            <button type="button" className="btn btn--outline" onClick={() => setShowAdd(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(15rem, 1fr))',
          gap: '0.85rem',
        }}
      >
        {rooms.map((room) => (
          <article key={room.number} className="panel">
            <div className="panel__head">
              <h2 className="panel__title">
                <BedDouble size={18} color="#f4be37" />
                <span>Room {room.number}</span>
              </h2>
              <span
                className={`status-pill ${
                  room.status === 'Occupied'
                    ? 'status-pill--preparing'
                    : 'status-pill--ready'
                }`}
              >
                {room.status}
              </span>
            </div>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              {room.type} • ₹{room.rent.toLocaleString('en-IN')}/night
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
              <button
                type="button"
                className="btn btn--outline btn--full"
                {/* onClick={() => {
                  setStayInfo((prev) => ({
                    ...prev,
                    roomNumber: room.number,
                    roomType: room.type,
                  }));
                  navigate(
                    room.status === 'Occupied'
                      ? '/admin/booking/qr'
                      : '/admin/booking'
                  );
                }} */}

                  onClick={async () => {
  if (room.status === 'Occupied') {
    try {
      setStayInfo((prev) => ({
        ...prev,
        roomNumber: room.number,
        roomType: room.type,
      }));

      await reissueBookingQr(room.bookingId);

      navigate('/admin/booking/qr');
    } catch (error) {
      console.error('Failed to load room QR:', error);
    }

    return;
  }

  setStayInfo((prev) => ({
    ...prev,
    roomNumber: room.number,
    roomType: room.type,
  }));

  navigate('/admin/booking');
}}
              >
                {room.status === 'Occupied' ? (
                  <>
                    <QrCode size={15} />
                    <span>View QR</span>
                  </>
                ) : (
                  <>
                    <UserPlus size={15} />
                    <span>Book Room</span>
                  </>
                )}
              </button>
            </div>
          </article>
        ))}
      </div>
    </AdminLayout>
  );
}

export default RoomsPage;
