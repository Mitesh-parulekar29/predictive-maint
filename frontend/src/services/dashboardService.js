import api from './api';

export const getDashboard = () => api.get('/api/dashboard').then((r) => r.data);

export const listMachines = () => api.get('/api/machines').then((r) => r.data);

export const createMachine = (payload) => api.post('/api/machines', payload).then((r) => r.data.machine);

export const getMachine = (id) => api.get(`/api/machines/${encodeURIComponent(id)}`).then((r) => r.data.machine);

export const updateMachine = (id, payload) =>
  api.put(`/api/machines/${encodeURIComponent(id)}`, payload).then((r) => r.data.machine);

export const deleteMachine = (id) => api.delete(`/api/machines/${encodeURIComponent(id)}`).then((r) => r.data);
