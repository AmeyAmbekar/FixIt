const TOKEN_KEY = 'fixit_session_token';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage quota issues
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  let res;
  try {
    res = await fetch(path, {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
  } catch {
    throw new Error('Unable to reach the FixIt server. Please ensure the backend is running.');
  }

  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok || data.ok === false) {
    const err = new Error(data.error || `Request failed (${res.status}).`);
    err.status = res.status;
    throw err;
  }

  return data;
}

export const api = {
  health: () => request('/api/health'),
  getServices: () => request('/api/services'),

  adminLogin: (username, password) =>
    request('/api/auth/admin/login', {
      method: 'POST',
      body: { username, password }
    }),

  customerRegister: (name, phone, email, password) =>
    request('/api/auth/customer/register', {
      method: 'POST',
      body: { name, phone, email, password }
    }),

  customerLogin: (email, password) =>
    request('/api/auth/customer/login', {
      method: 'POST',
      body: { email, password }
    }),

  logout: () => request('/api/auth/logout', { method: 'POST' }),
  me: () => request('/api/auth/me'),

  diagnose: (category, problem) =>
    request('/api/diagnose', {
      method: 'POST',
      body: { category, problem }
    }),

  getTechnicians: ({ specialization = '', q = '' } = {}) => {
    const params = new URLSearchParams();
    if (specialization) params.set('specialization', specialization);
    if (q) params.set('q', q);
    const qs = params.toString();
    return request(`/api/technicians${qs ? `?${qs}` : ''}`);
  },

  addTechnician: (payload) =>
    request('/api/technicians', {
      method: 'POST',
      body: payload
    }),

  submitRequest: (payload) =>
    request('/api/requests', {
      method: 'POST',
      body: payload
    }),

  getMyRequests: () => request('/api/my/requests'),
  getMyBills: () => request('/api/my/bills'),
  getMyProfile: () => request('/api/my/profile'),
  updateMyProfile: (payload) =>
    request('/api/my/profile', {
      method: 'PUT',
      body: payload
    }),

  getAdminStats: () => request('/api/stats'),
  getAllRequests: () => request('/api/requests'),

  assignTechnician: (requestId, technicianId) =>
    request('/api/requests/assign', {
      method: 'POST',
      body: { requestId, technicianId }
    }),

  updateRequestStatus: (requestId, status) =>
    request('/api/requests/status', {
      method: 'POST',
      body: { requestId, status }
    }),

  generateBill: (requestId) =>
    request('/api/bills', {
      method: 'POST',
      body: { requestId }
    })
};
