import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { customerApi, resolveMediaUrl } from '../services/api.js';
import {
  connectCustomerSocket,
  disconnectCustomerSocket,
} from '../services/socket.js';

const CustomerContext = createContext(null);

const STATUS_LABEL_MAP = {
  PLACED: 'Order Placed',
  PREPARING: 'Preparing in Kitchen',
  READY: 'Ready for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

function mapFoodDoc(doc) {
  return {
    id: doc._id,
    slug: doc.slug,
    name: doc.name,
    category: doc.categoryName || doc.category?.name || 'All',
    price: doc.price,
    rating: doc.rating ?? 4.5,
    reviews: doc.reviewsLabel || '100+ reviews',
    isVeg: Boolean(doc.isVeg),
    available: Boolean(doc.availability),
    timing: doc.timing || '7 AM – 11 PM',
    description: doc.description || '',
    image: resolveMediaUrl(doc.image),
  };
}

function mapOrderDoc(doc) {
  const created = doc.createdAt ? new Date(doc.createdAt) : new Date();
  const placedAt = created.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const dateLabel = created.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });

  const timestamps = {};
  (doc.statusHistory || []).forEach((entry) => {
    const label = STATUS_LABEL_MAP[entry.status] || entry.status;
    timestamps[label] = new Date(entry.at).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  });

  const statusLabel = STATUS_LABEL_MAP[doc.orderStatus] || doc.orderStatus;

  return {
    id: doc.orderId,
    orderId: doc.orderId,
    billNo: `BILL-${doc.orderId}`,
    roomNumber: `Room ${doc.roomNo}`,
    roomNo: doc.roomNo,
    items: (doc.items || []).map((item) => ({
      id: item.foodId,
      name: item.name,
      price: item.unitPrice,
      quantity: item.quantity,
      lineTotal: item.lineTotal,
      image: resolveMediaUrl(item.image),
    })),
    subtotal: doc.subtotal,
    gst: doc.tax,
    total: doc.total,
    paymentMethod: doc.paymentMethod,
    paymentStatus: doc.paymentStatus,
    orderStatus: doc.orderStatus,
    status: statusLabel,
    placedAt,
    dateTime: `${dateLabel} • ${placedAt}`,
    billDate: `${dateLabel} • ${placedAt}`,
    timestamps,
    estimatedMinutes:
      doc.orderStatus === 'DELIVERED'
        ? 0
        : doc.orderStatus === 'READY'
        ? 3
        : doc.orderStatus === 'PREPARING'
        ? 10
        : 18,
  };
}

export function CustomerProvider({ children }) {
  const [user, setUser] = useState(null);
  const [activeBooking, setActiveBooking] = useState(null);
  // const [authLoading, setAuthLoading] = useState(true);
  // const [authError, setAuthError] = useState('');
    const [authLoading, setAuthLoading] = useState(true);
  const [guestAccessLoading, setGuestAccessLoading] = useState(
    () => Boolean(new URLSearchParams(window.location.search).get('access'))
  );
  const [authError, setAuthError] = useState('');

  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState('');

  const [cart, setCart] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [activeOrderId, setActiveOrderId] = useState(null);

  const loadMenu = useCallback(async () => {
    setMenuLoading(true);
    setMenuError('');
    try {
      const [foodsRes, catsRes] = await Promise.all([
        customerApi.getFoods(),
        customerApi.getCategories(),
      ]);
      setMenuItems((foodsRes.foods || []).map(mapFoodDoc));
      const catNames = (catsRes.categories || []).map((c) => c.name);
      setCategories(['All', ...catNames]);
    } catch (err) {
      setMenuError(err.message || 'Unable to load menu.');
    } finally {
      setMenuLoading(false);
    }
  }, []);

  const refreshOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const res = await customerApi.getMyOrders();
      const mapped = (res.orders || []).map(mapOrderDoc);
      setOrders(mapped);
      setActiveOrderId((prev) => prev || mapped[0]?.id || null);
    } catch {
      setOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  const restoreSession = useCallback(async () => {
    setAuthLoading(true);
    setAuthError('');
    try {
      const params = new URLSearchParams(window.location.search);
      const accessToken = params.get('access');

      // if (accessToken) {
      //   const verified = await customerApi.verifyQrAccess(accessToken);
      //   setUser(verified.user);
      //   setActiveBooking(verified.activeBooking);
      //   // Clean token out of URL bar after establishing httpOnly session cookie
      //   window.history.replaceState({}, '', window.location.pathname);
      //   return;
      // }

            if (accessToken) {
        setGuestAccessLoading(true);
        const verified = await customerApi.verifyQrAccess(accessToken);
        setUser(verified.user);
        setActiveBooking(verified.activeBooking);
        // Clean token out of URL bar after establishing httpOnly session cookie
        window.history.replaceState({}, '', window.location.pathname);
        return;
      }

      const me = await customerApi.getMe();
      setUser(me.user);
      setActiveBooking(me.activeBooking);
    } catch (err) {
      if (err.status !== 401) {
        setAuthError(err.message || 'Unable to verify guest access.');
      }
      setUser(null);
      setActiveBooking(null);
    // } finally {
    //   setAuthLoading(false);
    // }
          } finally {
      setAuthLoading(false);
      setGuestAccessLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMenu();
    restoreSession();
  }, [loadMenu, restoreSession]);

  // Fetch orders & connect real Socket.IO when customer session is active
  useEffect(() => {
    if (!user || user.role !== 'customer') {
      disconnectCustomerSocket();
      setOrders([]);
      return;
    }

    refreshOrders();

    const socket = connectCustomerSocket();
    const handleOrderUpdate = (payload) => {
      if (!payload?.orderId) return;
      setOrders((prev) =>
        prev.map((order) => {
          if (order.orderId !== payload.orderId) return order;
          const nextTimestamps = { ...order.timestamps };
          if (Array.isArray(payload.statusHistory)) {
            payload.statusHistory.forEach((entry) => {
              const label = STATUS_LABEL_MAP[entry.status] || entry.status;
              nextTimestamps[label] = new Date(entry.at).toLocaleTimeString(
                'en-US',
                { hour: '2-digit', minute: '2-digit' }
              );
            });
          }
          const nextLabel =
            STATUS_LABEL_MAP[payload.orderStatus] || payload.orderStatus;
          return {
            ...order,
            orderStatus: payload.orderStatus,
            status: nextLabel,
            timestamps: nextTimestamps,
            estimatedMinutes:
              payload.orderStatus === 'DELIVERED'
                ? 0
                : payload.orderStatus === 'READY'
                ? 3
                : 10,
          };
        })
      );
    };

    socket.on('order:preparing', handleOrderUpdate);
    socket.on('order:ready', handleOrderUpdate);
    socket.on('order:delivered', handleOrderUpdate);

    return () => {
      socket.off('order:preparing', handleOrderUpdate);
      socket.off('order:ready', handleOrderUpdate);
      socket.off('order:delivered', handleOrderUpdate);
    };
  }, [user, refreshOrders]);

  const addToCart = (item, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((entry) => entry.id === item.id);
      if (existing) {
        return prev.map((entry) =>
          entry.id === item.id
            ? { ...entry, quantity: entry.quantity + quantity }
            : entry
        );
      }
      return [...prev, { ...item, quantity }];
    });
  };

  const incrementCartItem = (id) => {
    setCart((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, quantity: entry.quantity + 1 } : entry
      )
    );
  };

  const decrementCartItem = (id) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.id === id ? { ...entry, quantity: entry.quantity - 1 } : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const removeCartItem = (id) => {
    setCart((prev) => prev.filter((entry) => entry.id !== id));
  };

  const clearCart = () => setCart([]);

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id]
    );
  };

  const cartSummary = useMemo(() => {
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    // Display preview only; authoritative tax & total are always computed by backend on POST /api/orders
    const gst = Math.round(subtotal * 0.05);
    const total = subtotal + gst;
    return { itemCount, subtotal, gst, total };
  }, [cart]);

  const placeOrder = async (paymentMethod, notes = '') => {
    if (cart.length === 0) throw new Error('Your cart is empty.');

    const backendMethod =
      paymentMethod === 'UPI (Google Pay, PhonePe)'
        ? 'UPI'
        : paymentMethod === 'Cash (Add to Room Bill)'
        ? 'Room Bill'
        : paymentMethod;

    const result = await customerApi.placeOrder({
      items: cart.map((item) => ({
        foodId: item.id,
        quantity: item.quantity,
      })),
      paymentMethod: backendMethod,
      specialInstructions: notes,
    });

    const mapped = mapOrderDoc(result.order);
    setOrders((prev) => [mapped, ...prev]);
    setActiveOrderId(mapped.id);
    setCart([]);
    return mapped;
  };

  const submitFeedback = async (orderId, rating, comment) => {
    return customerApi.submitFeedback({ orderId, rating, comment });
  };

  const logout = async () => {
    try {
      await customerApi.logout();
    } finally {
      disconnectCustomerSocket();
      setUser(null);
      setActiveBooking(null);
      setOrders([]);
      setCart([]);
    }
  };

  const guestInfo = useMemo(() => {
    return {
      roomNumber: activeBooking?.roomNo
        ? `Room ${activeBooking.roomNo}`
        : 'Room Guest',
      guestName: user?.firstName || 'Guest',
      roomType: activeBooking?.roomType || 'Royal Stay Suite',
      checkIn: activeBooking?.checkIn
        ? new Date(activeBooking.checkIn).toLocaleDateString()
        : '—',
      checkOut: activeBooking?.checkOut
        ? new Date(activeBooking.checkOut).toLocaleDateString()
        : '—',
      email: user?.email || '',
      bookingId: activeBooking?.bookingId || '',
    };
  }, [user, activeBooking]);

  const activeOrder = useMemo(
    () => orders.find((o) => o.id === activeOrderId) || orders[0] || null,
    [orders, activeOrderId]
  );

  return (
    <CustomerContext.Provider
      value={{
        user,
        activeBooking,
         guestAccessLoading,
        authLoading,
        authError,
        guestInfo,
        menuItems,
        categories,
        menuLoading,
        menuError,
        loadMenu,
        cart,
        cartSummary,
        favorites,
        orders,
        ordersLoading,
        activeOrder,
        addToCart,
        incrementCartItem,
        decrementCartItem,
        removeCartItem,
        clearCart,
        toggleFavorite,
        placeOrder,
        refreshOrders,
        setActiveOrderId,
        submitFeedback,
        logout,
      }}
    >
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer() {
  const ctx = useContext(CustomerContext);
  if (!ctx) {
    throw new Error('useCustomer must be used within CustomerProvider');
  }
  return ctx;
}
