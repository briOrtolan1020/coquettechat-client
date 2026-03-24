import { API_URL } from './config';

async function request(path, { method = 'GET', token, body, isForm = false } = {}) {
  const headers = {};
  if (!isForm) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: isForm ? body : body ? JSON.stringify(body) : undefined
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Ocurrió un error');
  }
  return data;
}

export const api = {
  register: (payload) => request('/api/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload }),
  me: (token) => request('/api/auth/me', { token }),
  users: (token) => request('/api/users', { token }),
  chats: (token) => request('/api/chats', { token }),
  createDirect: (token, userId) => request('/api/chats/direct', { method: 'POST', token, body: { userId } }),
  createGroup: (token, payload) => request('/api/chats/group', { method: 'POST', token, body: payload }),
  messages: (token, chatId) => request(`/api/chats/${chatId}/messages`, { token }),
  uploadMessage: (token, chatId, formData) => request(`/api/upload/${chatId}`, { method: 'POST', token, body: formData, isForm: true })
};
