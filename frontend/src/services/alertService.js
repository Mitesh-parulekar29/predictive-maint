import api from './api';

export const listAlerts = (params) => api.get('/api/alerts', { params }).then((r) => r.data);

export const updateAlert = (id, payload) => api.put(`/api/alerts/${id}`, payload).then((r) => r.data.alert);
