import axios from 'axios';

const env = import.meta.env || {};

// When true, every service function returns simulated data from mockData.js,
// so the frontend works before the Express routes are finished.
export const USE_MOCK = env.VITE_USE_MOCK !== 'false';

const api = axios.create({
  baseURL: env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('bhms_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
