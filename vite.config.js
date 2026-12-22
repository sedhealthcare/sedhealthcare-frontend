/* global process */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  const isDev = command === 'serve'
  const backend = process.env.VITE_BACKEND_ORIGIN || 'http://localhost:5001'
  return {
    plugins: [react()],
    server: {
      port: 5173,
      // Route API calls through the Vite dev server so a single tunnel URL works
      // for both the app and its API.
      proxy: {
        '/api': { target: backend, changeOrigin: true },
      },
      // Allow Cloudflare quick-tunnel hosts — DEV ONLY.
      allowedHosts: isDev ? ['.trycloudflare.com', 'localhost', '127.0.0.1'] : [],
    },
  }
})
