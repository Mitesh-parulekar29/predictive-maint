import api from './api';

const clean = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));

export const listHistory = (params) => api.get('/api/history', { params: clean(params) }).then((r) => r.data);

export const getPrediction = (id) => api.get(`/api/history/${id}`).then((r) => r.data.prediction);

export const exportHistoryCsv = (params) =>
  api.get('/api/history', { params: clean({ ...params, format: 'csv' }), responseType: 'blob' });
