import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { kitchenApi, resolveMediaUrl } from '../services/api.js';
import {
  connectKitchenSocket,
  disconnectKitchenSocket,
} from '../services/socket.js';

const KitchenContext = createContext(null);

const STATUS_LABEL = {
  PLACED: 'New',
  PREPARING: 'Preparing',
  READY: 'Ready',
  DELIVERED: 'Completed',
  CANCELLED: 'Cancelled',
};

function mapKitchenOrder(doc) {
  const created = doc.createdAt ? new Date(doc.createdAt) : new Date();
  const minutesAgo = Math.max(
    0,
    Math.floor((Date.now() - created.getTime()) / 60000)
  );
  return {
    id: doc.orderId,
    orderId: doc.orderId,
    roomNumber: doc.roomNo,
    orderTime: created.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    elapsedLabel: doc.orderStatus === 'DELIVERED' ? '' : `${minutesAgo} min`,
    orderStatus: doc.orderStatus,
    status: STATUS_LABEL[doc.orderStatus] || doc.orderStatus,
    specialInstructions: doc.specialInstructions || '',
    items: (doc.items || []).map((item) => ({
      name: item.name,
      quantity: item.quantity,
      image: resolveMediaUrl(item.image),
    })),
  };
}

export function KitchenProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError('');
    try {
      const res = await kitchenApi.getOrders();
      setOrders((res.orders || []).map(mapKitchenOrder));
    } catch (err) {
      setOrdersError(err.message || 'Unable to load kitchen orders.');
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  const restoreSession = useCallback(async () => {
    setAuthLoading(true);
    try {
      const me = await kitchenApi.getMe();
      if (me.user?.role === 'kitchen') {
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
    if (!user || user.role !== 'kitchen') {
      disconnectKitchenSocket();
      setOrders([]);
      return;
    }

    loadOrders();

    const socket = connectKitchenSocket();

    const handleNewOrder = (payload) => {
      if (!payload?.orderId) return;
      const mapped = mapKitchenOrder(payload);
      setOrders((prev) => {
        if (prev.some((o) => o.orderId === mapped.orderId)) return prev;
        return [mapped, ...prev];
      });
    };

    const handleStatusChange = (payload) => {
      if (!payload?.orderId) return;
      setOrders((prev) =>
        prev.map((o) =>
          o.orderId === payload.orderId
            ? {
                ...o,
                orderStatus: payload.orderStatus,
                status: STATUS_LABEL[payload.orderStatus] || payload.orderStatus,
              }
            : o
        )
      );
    };

    socket.on('order:new', handleNewOrder);
    socket.on('order:preparing', handleStatusChange);
    socket.on('order:ready', handleStatusChange);
    socket.on('order:delivered', handleStatusChange);

    return () => {
      socket.off('order:new', handleNewOrder);
      socket.off('order:preparing', handleStatusChange);
      socket.off('order:ready', handleStatusChange);
      socket.off('order:delivered', handleStatusChange);
    };
  }, [user, loadOrders]);

  const login = async (email, password) => {
    const res = await kitchenApi.login(email, password);
    if (res.user?.role !== 'kitchen') {
      await kitchenApi.logout();
      throw new Error('This account does not have kitchen staff access.');
    }
    setUser(res.user);
    return res.user;
  };

  const logout = async () => {
    try {
      await kitchenApi.logout();
    } finally {
      disconnectKitchenSocket();
      setUser(null);
      setOrders([]);
    }
  };

  const updateOrderStatus = async (orderId, nextBackendStatus) => {
    const res = await kitchenApi.updateOrderStatus(orderId, nextBackendStatus);
    const updated = mapKitchenOrder(res.order);
    setOrders((prev) =>
      prev.map((o) => (o.orderId === updated.orderId ? updated : o))
    );
    return updated;
  };

  const counts = useMemo(() => {
    return {
      total: orders.length,
      new: orders.filter((o) => o.orderStatus === 'PLACED').length,
      accepted: 0,
      preparing: orders.filter((o) => o.orderStatus === 'PREPARING').length,
      inProgress: orders.filter((o) => o.orderStatus === 'PREPARING').length,
      ready: orders.filter((o) => o.orderStatus === 'READY').length,
      completed: orders.filter((o) => o.orderStatus === 'DELIVERED').length,
    };
  }, [orders]);

  return (
    <KitchenContext.Provider
      value={{
        user,
        authLoading,
        login,
        logout,
        orders,
        ordersLoading,
        ordersError,
        loadOrders,
        counts,
        updateOrderStatus,
      }}
    >
      {children}
    </KitchenContext.Provider>
  );
}

export function useKitchen() {
  const ctx = useContext(KitchenContext);
  if (!ctx) {
    throw new Error('useKitchen must be used within KitchenProvider');
  }
  return ctx;
}
