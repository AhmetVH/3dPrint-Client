import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// vite.config.js
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://localhost:7218',
        changeOrigin: true,
        secure: false,
      },
      // Burayı '/hubs/printer' yerine '/hubs' olarak genişletelim
      '/hubs': { 
        target: 'https://localhost:7218',
        ws: true, // WebSocket desteği
        changeOrigin: true,
        secure: false,
      }
    }
  }
})