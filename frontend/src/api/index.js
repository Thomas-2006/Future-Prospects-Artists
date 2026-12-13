import { api } from './client.js';

export const authApi = {
  register: (data) => api('/auth/register', { method: 'POST', body: data }),
};


