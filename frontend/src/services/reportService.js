import api from './api';

export const getSummary = () => api.get('/api/reports/summary').then((r) => r.data);

export const exportReport = (format) => api.get('/api/reports/export', { params: { format }, responseType: 'blob' });
