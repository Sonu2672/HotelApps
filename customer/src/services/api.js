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

export const customerApi = {
  getMe: () => apiRequest('/api/auth/me'),
  logout: () => apiRequest('/api/auth/logout', { method: 'POST' }),
  verifyQrAccess: (token) =>
    apiRequest('/api/bookings/access/verify', { method: 'POST', body: { token } }),
  getCategories: () => apiRequest('/api/categories'),
  getFoods: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest(`/api/foods${suffix}`);
  },
  getFoodById: (id) => apiRequest(`/api/foods/${encodeURIComponent(id)}`),
  placeOrder: (body) => apiRequest('/api/orders', { method: 'POST', body }),
  getMyOrders: () => apiRequest('/api/orders/my-orders'),
  getOrderById: (orderId) =>
    apiRequest(`/api/orders/${encodeURIComponent(orderId)}`),
  getOrderBill: (orderId) =>
    apiRequest(`/api/orders/${encodeURIComponent(orderId)}/bill`),
  submitFeedback: (body) => apiRequest('/api/feedback', { method: 'POST', body }),
  createPaymentOrder: (orderId) =>
    apiRequest('/api/payments/create-order', {
      method: 'POST',
      body: { orderId },
    }),
  verifyPayment: (body) =>
    apiRequest('/api/payments/verify', { method: 'POST', body }),
};
