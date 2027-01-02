import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { adminApi, resolveMediaUrl } from '../services/api.js';

const AdminContext = createContext(null);

const DEFAULT_GUEST = {
  firstName: '',
  lastName: '',
  mobile: '',
  email: '',
  idType: 'Aadhaar / Passport',
};

const DEFAULT_STAY = {
  roomNumber: '101',
  roomType: 'Deluxe Suite',
  checkIn: '',
  checkOut: '',
  guests: 2,
  bookingAmount: '',
};

const DEFAULT_PAYMENT = {
  totalAmount: '',
  paidAmount: '',
  method: 'Cash',
  status: 'Pending',
};

export function AdminProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [guestInfo, setGuestInfo] = useState(DEFAULT_GUEST);
  const [stayInfo, setStayInfo] = useState(DEFAULT_STAY);
  const [paymentInfo, setPaymentInfo] = useState(DEFAULT_PAYMENT);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const [metrics, setMetrics] = useState({
    totalOrders: 0,
    totalSales: 0,
    occupiedRooms: 0,
    availableRooms: 0,
    maintenanceRooms: 0,
    totalRooms: 0,
    pendingOrders: 0,
  });
  const [rooms, setRooms] = useState([]);
  const [orders, setOrders] = useState([]);
  const [charts, setCharts] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    salesByDay: [0, 0, 0, 0, 0, 0, 0],
    ordersByDay: [0, 0, 0, 0, 0, 0, 0],
  });
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState('');

  const loadDashboard = useCallback(async () => {
    setDashboardLoading(true);
    setDashboardError('');
    try {
      const data = await adminApi.getDashboard();
      setMetrics(data.metrics || {});
      setRooms(
        (data.rooms || []).map((r) => ({
          ...r,
          number: r.roomNo,
          type: r.roomType,
        }))
      );
      setOrders(
        (data.recentOrders || []).map((o) => ({
          ...o,
          id: o.orderId,
          room: `Room ${o.roomNo}`,
          status: o.orderStatus,
          amount: o.total,
          image: resolveMediaUrl(o.items?.[0]?.image),
        }))
      );
      if (data.charts) setCharts(data.charts);
    } catch (err) {
      setDashboardError(err.message || 'Unable to load dashboard.');
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  const restoreSession = useCallback(async () => {
    setAuthLoading(true);
    try {
      const me = await adminApi.getMe();
      if (me.user?.role === 'admin') {
        setUser(me.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadDashboard();
    }
  }, [user, loadDashboard]);

  const login = async (email, password) => {
    const res = await adminApi.login(email, password);
    if (res.user?.role !== 'admin') {
      await adminApi.logout();
      throw new Error('This account does not have admin access.');
    }
    setUser(res.user);
    return res.user;
  };

  const logout = async () => {
    try {
      await adminApi.logout();
    } finally {
      setUser(null);
      setRooms([]);
      setOrders([]);
    }
  };

  const confirmBooking = async () => {
    const payload = {
      firstName: guestInfo.firstName.trim(),
      lastName: guestInfo.lastName.trim(),
      mobileNumber: guestInfo.mobile.trim(),
      email: guestInfo.email.trim() || undefined,
      roomNo: stayInfo.roomNumber,
      roomType: stayInfo.roomType,
      checkIn: stayInfo.checkIn,
      checkOut: stayInfo.checkOut,
      numberOfGuests: Number(stayInfo.guests) || 1,
      bookingAmount: Number(stayInfo.bookingAmount),
      payment: {
        totalAmount: Number(paymentInfo.totalAmount || stayInfo.bookingAmount),
        paidAmount: Number(paymentInfo.paidAmount || 0),
        method: paymentInfo.method.startsWith('Online')
          ? 'Online'
          : paymentInfo.method,
        status: paymentInfo.status,
      },
    };

    

    const result = await adminApi.createBooking(payload);

    const record = {
      reference: result.booking.bookingId,
      guestId: result.booking.guestId,
      qrUrl: result.qrUrl,
      guest: result.guest,
      stay: {
        roomNumber: result.booking.roomNo,
        roomType: result.booking.roomType,
        checkIn: result.booking.checkIn,
        checkOut: result.booking.checkOut,
        guests: result.booking.numberOfGuests,
      },
      payment: result.booking.payment,
      confirmedAt: new Date(result.booking.createdAt).toLocaleString(),
    };

    setConfirmedBooking(record);
    await loadDashboard();
    return record;
  };


  // 


const reissueBookingQr = async (bookingId) => {
  const result = await adminApi.reissueBookingQr(bookingId);

  console.log('REISSUE QR RESULT:', result);

  const record = {
    reference: result.booking.bookingId,
    guestId: result.booking.guestId,
    qrUrl: result.qrUrl,
    guest: result.guest,
    stay: {
      roomNumber: result.booking.roomNo,
      roomType: result.booking.roomType,
      checkIn: result.booking.checkIn,
      checkOut: result.booking.checkOut,
      guests: result.booking.numberOfGuests,
    },
    payment: result.booking.payment,
    confirmedAt: new Date(
      result.booking.createdAt
    ).toLocaleString(),
  };

  console.log('QR RECORD:', record);

  setConfirmedBooking(record);

  return record;
};












  

  const resetBookingFlow = () => {
    setGuestInfo(DEFAULT_GUEST);
    setStayInfo(DEFAULT_STAY);
    setPaymentInfo(DEFAULT_PAYMENT);
    setConfirmedBooking(null);
  };

  const addRoom = async ({ number, type, rent }) => {
    await adminApi.createRoom({
      roomNo: number,
      roomType: type,
      dailyRate: Number(rent) || 1500,
    });
    await loadDashboard();
  };

  return (
    // <AdminContext.Provider
    //   value={{
    //     user,
    //     authLoading,
    //     login,
    //     logout,
    //     guestInfo,
    //     setGuestInfo,
    //     stayInfo,
    //     setStayInfo,
    //     paymentInfo,
    //     setPaymentInfo,
    //     confirmedBooking,
    //     confirmBooking,
    //     resetBookingFlow,
    //     metrics,
    //     rooms,
    //     addRoom,
    //     kitchenOrders: orders.slice(0, 3),
    //     recentOrders: orders.slice(0, 6),
    //     charts,
    //     dashboardLoading,
    //     dashboardError,
    //     loadDashboard,
    //   }}
    // >

    <AdminContext.Provider
  value={{
    user,
    authLoading,
    login,
    logout,
    guestInfo,
    setGuestInfo,
    stayInfo,
    setStayInfo,
    paymentInfo,
    setPaymentInfo,
    confirmedBooking,
    confirmBooking,
    reissueBookingQr,
    resetBookingFlow,
    metrics,
    rooms,
    addRoom,
    kitchenOrders: orders.slice(0, 3),
    recentOrders: orders.slice(0, 6),
    charts,
    dashboardLoading,
    dashboardError,
    loadDashboard,
  }}
>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error('useAdmin must be used within AdminProvider');
  }
  return ctx;
}
