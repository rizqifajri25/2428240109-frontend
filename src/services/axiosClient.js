import axios from 'axios';

export const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
export const TOKEN_STORAGE_KEY = 'warung-nusantara-token';

export class ApiError extends Error {
  constructor(status, message, detail = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

let unauthorizedHandler = null;

export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function getStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Abaikan bila localStorage tidak tersedia
  }
}

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: sisipkan Authorization: Bearer <token> secara otomatis
axiosClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: normalisasi error dan tangani 401 (auto-logout)
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
      const abortErr = new Error('Permintaan dibatalkan');
      abortErr.name = 'AbortError';
      return Promise.reject(abortErr);
    }

    if (!error.response) {
      return Promise.reject(
        new ApiError(
          0,
          'Tidak dapat terhubung ke layanan. Periksa koneksi internet Anda lalu coba lagi.'
        )
      );
    }

    const { status, data } = error.response;
    const reqUrl = String(error.config?.url || '');
    const isAuthAttempt = reqUrl.includes('/auth/login') || reqUrl.includes('/auth/register');

    if (status === 401 && !isAuthAttempt) {
      setStoredToken('');
      if (typeof unauthorizedHandler === 'function') {
        unauthorizedHandler(data?.message || 'Sesi berakhir. Silakan login kembali.');
      }
    }

    return Promise.reject(
      new ApiError(
        status,
        data?.message || 'Terjadi kendala saat memproses permintaan. Silakan coba lagi.',
        data?.data ?? null
      )
    );
  }
);

export default axiosClient;
