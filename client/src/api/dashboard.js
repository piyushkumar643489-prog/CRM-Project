import api from './axiosConfig';
export const getDashboard = () => api.get('/dashboard');
export const getReports = (params) => api.get('/dashboard/reports', { params });
