const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

const TOKEN_KEY = 'carsking_access_token';
const REFRESH_KEY = 'carsking_refresh_token';

export const getAccessToken = () => localStorage.getItem(TOKEN_KEY);
export const getRefreshToken = () => localStorage.getItem(REFRESH_KEY);

export const setTokens = (access, refresh) => {
  if (access) localStorage.setItem(TOKEN_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
};

export const clearTokens = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
};

let refreshPromise = null;

async function refreshAccessToken() {
  const refresh = getRefreshToken();
  if (!refresh) return null;
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE}/accounts/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    })
      .then(async (res) => {
        if (!res.ok) {
          clearTokens();
          return null;
        }
        const data = await res.json();
        setTokens(data.access, data.refresh || refresh);
        return data.access;
      })
      .catch(() => null)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiRequest(path, options = {}, retry = true) {
  const token = getAccessToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && retry && getRefreshToken() && !path.includes('/accounts/login/')) {
    const newAccess = await refreshAccessToken();
    if (newAccess) {
      return apiRequest(path, options, false);
    }
  }

  if (response.status === 204) return null;

  let data = null;
  const text = await response.text();
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { detail: text };
  }

  if (!response.ok) {
    const message =
      data?.detail ||
      (data && typeof data === 'object'
        ? Object.entries(data)
            .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
            .join(' | ')
        : 'Request failed');
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const toQuery = (params = {}) => {
  const usp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '' && v !== 'all') {
      usp.append(k, String(v));
    }
  });
  const qs = usp.toString();
  return qs ? `?${qs}` : '';
};

export const api = {
  // Platform
  health: () => apiRequest('/health/'),
  stats: () => apiRequest('/stats/'),

  // Auth
  login: (username, password) =>
    apiRequest('/accounts/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  register: (payload) =>
    apiRequest('/accounts/register/', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getProfile: () => apiRequest('/accounts/profile/'),
  updateProfile: (payload) =>
    apiRequest('/accounts/profile/', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  getDashboardSummary: () => apiRequest('/accounts/dashboard/'),

  // Vehicles
  getVehicles: (params = {}) => apiRequest(`/vehicles/${toQuery(params)}`),
  getVehicle: (id) => apiRequest(`/vehicles/${id}/`),
  createVehicle: (payload) =>
    apiRequest('/vehicles/', {
      method: 'POST',
      body: payload instanceof FormData ? payload : JSON.stringify(payload),
    }),
  updateVehicle: (id, payload) =>
    apiRequest(`/vehicles/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteVehicle: (id) => apiRequest(`/vehicles/${id}/`, { method: 'DELETE' }),
  incrementView: (id) => apiRequest(`/vehicles/${id}/increment_view/`, { method: 'POST' }),
  toggleFavorite: (id) => apiRequest(`/vehicles/${id}/toggle_favorite/`, { method: 'POST' }),
  getFavorites: () => apiRequest('/vehicles/favorites/'),
  getMyListings: () => apiRequest('/vehicles/my_listings/'),
  getFeaturedVehicles: () => apiRequest('/vehicles/featured/'),
  getFacets: () => apiRequest('/vehicles/facets/'),
  compareVehicles: (ids) => apiRequest(`/vehicles/compare/?ids=${ids.join(',')}`),
  evaluateVehicle: (payload) =>
    apiRequest('/vehicles/evaluate/', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Inquiries
  createInquiry: (payload) =>
    apiRequest('/vehicles/inquiries/', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getInquiries: () => apiRequest('/vehicles/inquiries/'),
  updateInquiry: (id, payload) =>
    apiRequest(`/vehicles/inquiries/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // Products
  getProductCategories: () => apiRequest('/products/categories/'),
  getProducts: (params = {}) => apiRequest(`/products/${toQuery(params)}`),

  // Services
  getServicePackages: (params = {}) => apiRequest(`/services/packages/${toQuery(params)}`),
  getServiceBookings: () => apiRequest('/services/bookings/'),
  createServiceBooking: (payload) =>
    apiRequest('/services/bookings/', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  cancelServiceBooking: (id) =>
    apiRequest(`/services/bookings/${id}/cancel/`, { method: 'POST' }),

  // Orders
  getOrders: () => apiRequest('/orders/'),
  createOrder: (payload) =>
    apiRequest('/orders/', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
