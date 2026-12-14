// Wrapper fetch terpusat untuk semua request ke API Tugas 3.
// Membaca VITE_API_URL dari file .env (fallback ke '/api' yang di-proxy oleh vite.config.js).
export const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

export const APP_INFO = {
  appName: import.meta.env.VITE_APP_NAME || 'Warung Nusantara Menu API',
  npm: import.meta.env.VITE_NPM || '2428240109',
  nama: import.meta.env.VITE_NAMA || 'Rizqi Fajri',
};

export class ApiError extends Error {
  constructor(status, message, detail = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

export async function apiFetch(path, { method = 'GET', body, signal } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(
      0,
      'Tidak dapat terhubung ke server API. Pastikan backend Tugas 3 berjalan di http://localhost:3000.'
    );
  }

  if (response.status === 204) return null;

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(
      response.status,
      payload?.message || `Permintaan gagal (HTTP ${response.status})`,
      payload?.data ?? null
    );
  }

  return payload;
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
