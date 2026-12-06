import api from './api';

export const login = (username, password) =>
  api.post('/api/auth/login', { username, password }).then((r) => r.data);

export const register = (payload) => api.post('/api/auth/register', payload).then((r) => r.data);

export const logout = () => api.post('/api/auth/logout').then((r) => r.data);

export const getMe = () => api.get('/api/users/me').then((r) => r.data.user);
