export const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

export function resolveMediaUrl(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

export async function apiRequest(endpoint, options = {}) {
  const { method = 'GET', body, headers = {} } = options;

  const config = {
    method,
    credentials: 'include',
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
  };

  if (body !== undefined) {
    config.body = typeof body === 'string' ? body : JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, config);
  } catch {
    const err = new Error('Unable to reach server. Please ensure the backend is running.');
    err.status = 0;
    throw err;
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || (payload && payload.success === false)) {
    const err = new Error(
      payload?.message || `Request failed with status ${response.status}`
    );
    err.status = response.status;
    err.errors = payload?.errors || null;
    throw err;
  }

  return payload?.data ?? payload;
}

export const adminApi = {
  login: (email, password) =>
    apiRequest('/api/auth/login', { method: 'POST', body: { email, password } }),
  logout: () => apiRequest('/api/auth/logout', { method: 'POST' }),
  getMe: () => apiRequest('/api/auth/me'),
  getDashboard: () => apiRequest('/api/admin/dashboard'),
  getRooms: () => apiRequest('/api/admin/rooms'),
  createRoom: (body) => apiRequest('/api/admin/rooms', { method: 'POST', body }),
  getOrders: () => apiRequest('/api/admin/orders'),
  getRoomBill: (roomNo) =>
    apiRequest(`/api/admin/rooms/${encodeURIComponent(roomNo)}/bill`),
  createBooking: (body) => apiRequest('/api/bookings', { method: 'POST', body }),
  listBookings: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/api/bookings${qs ? `?${qs}` : ''}`);
  },
};
