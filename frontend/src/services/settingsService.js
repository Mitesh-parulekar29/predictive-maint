import api from './api';

export const getSettings = () => api.get('/api/settings').then((r) => r.data.settings);

export const updateSettings = (payload) =>
  api.put('/api/settings', payload).then((r) => r.data.settings ?? r.data);
