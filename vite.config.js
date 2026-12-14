import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Konfigurasi Vite:
// - Menjalankan dev server di port 5173 (sesuai CORS_ORIGIN backend)
// - Menyediakan proxy /api -> http://localhost:3000 untuk fleksibilitas pengembangan
// - Menyediakan alias '@' yang mengarah ke folder ./src
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: process.env.BACKEND_URL || 'http://localhost:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});
