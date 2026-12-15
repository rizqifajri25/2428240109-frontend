import axiosClient, {
  API_BASE_URL,
  ApiError,
  TOKEN_STORAGE_KEY,
  getStoredToken,
  setStoredToken,
} from '@/services/axiosClient';

export { API_BASE_URL, ApiError, TOKEN_STORAGE_KEY, getStoredToken, setStoredToken };

export const APP_INFO = {
  appName: import.meta.env.VITE_APP_NAME || 'Warung Nusantara',
  npm: import.meta.env.VITE_NPM || '2428240109',
  nama: import.meta.env.VITE_NAMA || 'Rizqi Fajri',
};

export async function apiFetch(path, { method = 'GET', body, headers, signal } = {}) {
  const response = await axiosClient.request({
    url: path,
    method,
    data: body,
    headers,
    signal,
  });

  if (response.status === 204) return null;
  return response.data;
}

// ---------- Auth JWT (Tugas 4) ----------
export function registerUser(payload) {
  return apiFetch('/auth/register', { method: 'POST', body: payload });
}

export function loginUser(credentials) {
  return apiFetch('/auth/login', { method: 'POST', body: credentials });
}

export function getCurrentUser(signal) {
  return apiFetch('/auth/me', { method: 'GET', signal });
}

// ---------- CRUD Menu Items (Tugas 4) ----------
export function createMenuItem(payload) {
  return apiFetch('/menu-items', { method: 'POST', body: payload });
}

export function updateMenuItem(id, payload) {
  return apiFetch(`/menu-items/${id}`, { method: 'PUT', body: payload });
}

export function deleteMenuItem(id) {
  return apiFetch(`/menu-items/${id}`, { method: 'DELETE' });
}

// ---------- CRUD Kategori Menu ----------
export function createCategory(payload) {
  return apiFetch('/menu-items/categories', { method: 'POST', body: payload });
}

export function updateCategory(id, payload) {
  return apiFetch(`/menu-items/categories/${id}`, { method: 'PUT', body: payload });
}

export function deleteCategory(id) {
  return apiFetch(`/menu-items/categories/${id}`, { method: 'DELETE' });
}

export function buildQuery(params = {}) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  }
  const queryString = search.toString();
  return queryString ? `?${queryString}` : '';
}

export function formatRupiah(nominal) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(nominal) || 0);
}
