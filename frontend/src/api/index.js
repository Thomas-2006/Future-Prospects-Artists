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

export const artistsApi = {
  getOwn: () => api('/artists/me'),
  updateOwn: (data) => api('/artists/me', { method: 'PUT', body: data }),
  uploadAvatar: (file) => upload('/artists/me/avatar', file),
  uploadBanner: (file) => upload('/artists/me/banner', file),
  getPublic: (id) => api(`/artists/${encodeURIComponent(id)}`),
};

function upload(path, file) {
  const formData = new FormData();
  formData.append('image', file);
  return api(path, { method: 'POST', formData });
}
