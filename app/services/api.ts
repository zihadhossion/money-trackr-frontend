import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling and token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Prevent infinite loops if the refresh endpoint itself fails
    if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url?.includes('/auth/refresh')) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('money-trackr-refreshToken');

      if (refreshToken) {
        try {
          // Attempt to refresh token
          await api.post('/auth/refresh', { refreshToken });
          
          // Retry the original request
          return api(originalRequest);
        } catch (refreshError) {
          // Refresh failed, clear token and redirect to login
          localStorage.removeItem('money-trackr-refreshToken');
          if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
            window.location.href = '/login';
          }
        }
      } else {
        // No refresh token, redirect to login
        if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
          localStorage.removeItem('money-trackr-refreshToken'); // Ensure it's cleared just in case
          window.location.href = '/login';
        }
      }
    }
    
    // If it's a 401 on the refresh token endpoint, ensure we logout
    if (error.response?.status === 401 && originalRequest.url?.includes('/auth/refresh')) {
        localStorage.removeItem('money-trackr-refreshToken');
        if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
            window.location.href = '/login';
        }
    }

    return Promise.reject(error);
  }
);

export default api;
