import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // In development, forward /api requests to the Express server,
    // so the frontend can call fetch('/api/...') without hard-coding a URL.
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
})
