import { api } from './client.js';
import { download } from './client.js';

export const authApi = {
  register: (data) => api('/auth/register', { method: 'POST', body: data }),
  login: (data) => api('/auth/login', { method: 'POST', body: data }),
  logout: () => api('/auth/logout', { method: 'POST' }),
  me: () => api('/auth/me'),
};

export const usersApi = {
  exportData: () => download('/users/me/export', 'mis-datos-future-prospects-artists.json'),
  deleteAccount: (password) => api('/users/me', { method: 'DELETE', body: { password } }),
};

