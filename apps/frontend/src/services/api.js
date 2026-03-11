import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
  // Try direct token first, then fall back to Zustand persisted store
  let token = localStorage.getItem('token');
  if (!token) {
    try {
      const stored = localStorage.getItem('auth-storage');
      if (stored) token = JSON.parse(stored)?.state?.token;
    } catch {}
  }
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
