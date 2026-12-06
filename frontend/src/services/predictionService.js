import api from './api';

export const predict = (payload) => api.post('/predict', payload).then((r) => r.data);

export const getHealth = () => api.get('/api/health').then((r) => r.data);
