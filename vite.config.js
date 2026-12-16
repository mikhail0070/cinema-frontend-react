import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/auth': { target: 'http://localhost:8000', changeOrigin: true },
      '/movies': { target: 'http://localhost:8000', changeOrigin: true },
      '/halls': { target: 'http://localhost:8000', changeOrigin: true },
      '/sessions': { target: 'http://localhost:8000', changeOrigin: true },
      '/bookings': { target: 'http://localhost:8000', changeOrigin: true },
      '/admin/': { target: 'http://localhost:8000', changeOrigin: true }, // Слэш обязателен!
    }
  }
})