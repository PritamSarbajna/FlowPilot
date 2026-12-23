
import axios from 'axios';

const apiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api')
  .trim()
  .replace(/\/+$/, '');

const baseURL = apiUrl.endsWith('/api')
  ? apiUrl
  : `${apiUrl}/api`;

const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let refreshPromise = null;

export const refreshSessionRequest = () => {
  if (!refreshPromise) {
    refreshPromise = api.post('/auth/refresh')
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

api.interceptors.response.use(
  response => response,

  async error => {
    const originalRequest = error.config;
    const url = originalRequest?.url || '';

    const isAuthRequest = [
      '/auth/login',
      '/auth/register',
      '/auth/refresh',
      '/auth/logout',
      '/auth/forgot-password',
      '/auth/reset-password',
    ].some(path => url.includes(path));

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isAuthRequest
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      await refreshSessionRequest();
      return api(originalRequest);
    } catch (refreshError) {
      window.dispatchEvent(
        new Event('flowpilot:session-expired')
      );

      return Promise.reject(refreshError);
    }
  }
);

export default api;
