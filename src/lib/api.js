function normalizeBasePath(value = '/') {
  if (!value || value === '/') return '';
  return `/${value.replace(/^\/|\/$/g, '')}`;
}

const appBasePath = normalizeBasePath(import.meta.env.BASE_URL);
const API_BASE = import.meta.env.VITE_API_URL || `${appBasePath}/api`;
const TOKEN_KEY = 'chatbot_admin_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Request failed.');
  }

  return data;
}

export const api = {
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
  dashboard: () => request('/dashboard'),
  listKnowledge: () => request('/knowledge'),
  createKnowledge: (payload) =>
    request('/knowledge', { method: 'POST', body: JSON.stringify(payload) }),
  updateKnowledge: (id, payload) =>
    request(`/knowledge/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteKnowledge: (id) => request(`/knowledge/${id}`, { method: 'DELETE' }),
  listLeads: () => request('/leads'),
  updateLeadStatus: (id, status) =>
    request(`/leads/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  sendChatMessage: (payload) =>
    request('/chat/message', { method: 'POST', body: JSON.stringify(payload) })
};
