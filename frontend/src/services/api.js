// src/services/api.js
const BASE_URL = process.env.REACT_APP_API_URL || '/api';

function getToken() {
  return localStorage.getItem('finance_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// Auth
export const authApi = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  register: (data) => request('/auth/register', { method: 'POST', body: data }),
  me: () => request('/auth/me'),
};

// Records
export const recordsApi = {
  list: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/records${q ? '?' + q : ''}`);
  },
  get: (id) => request(`/records/${id}`),
  create: (data) => request('/records', { method: 'POST', body: data }),
  update: (id, data) => request(`/records/${id}`, { method: 'PATCH', body: data }),
  delete: (id) => request(`/records/${id}`, { method: 'DELETE' }),
  categories: () => request('/records/categories'),
};

// Dashboard
export const dashboardApi = {
  summary: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/dashboard/summary${q ? '?' + q : ''}`);
  },
  categoryBreakdown: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/dashboard/categories${q ? '?' + q : ''}`);
  },
  monthlyTrends: () => request('/dashboard/trends/monthly'),
  recentActivity: (limit = 8) => request(`/dashboard/recent?limit=${limit}`),
  insights: () => request('/dashboard/insights'),
};

// Users
export const usersApi = {
  list: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/users${q ? '?' + q : ''}`);
  },
  create: (data) => request('/users', { method: 'POST', body: data }),
  update: (id, data) => request(`/users/${id}`, { method: 'PATCH', body: data }),
  deactivate: (id) => request(`/users/${id}`, { method: 'DELETE' }),
};