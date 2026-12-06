import api from './api';

export const updateMe = (payload) => api.put('/api/users/me', payload).then((r) => r.data.user);

export const listUsers = (status) =>
  api.get('/api/users', { params: status ? { status } : {} }).then((r) => r.data.users);

export const approveUser = (id) => api.post(`/api/users/${id}/approve`).then((r) => r.data.user);

export const disableUser = (id) => api.post(`/api/users/${id}/disable`).then((r) => r.data.user);

export const enableUser = (id) => api.post(`/api/users/${id}/enable`).then((r) => r.data.user);

export const setUserRole = (id, role) => api.put(`/api/users/${id}/role`, { role }).then((r) => r.data.user);
