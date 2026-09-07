import axios from 'axios';

const api = axios.create({
  baseURL: '/api'
});

// Interceptor to attach Authorization JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('varuna_gowri_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor to catch 401/403 unauthorized errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401)) {
      // Clear expired credentials if customer
      const user = JSON.parse(localStorage.getItem('varuna_gowri_user') || '{}');
      if (user && user.role !== 'owner') {
        localStorage.removeItem('varuna_gowri_token');
        localStorage.removeItem('varuna_gowri_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
