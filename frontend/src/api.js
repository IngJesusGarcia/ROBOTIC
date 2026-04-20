import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Interceptor de errores global
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const mensaje = error.response?.data?.error || error.response?.data?.message || 'Error de conexión';
    console.error('[API Error]', mensaje, error.response?.data);
    return Promise.reject(error);
  }
);

export default api;
