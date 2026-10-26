import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const { API = '' } = loadEnv(mode, process.cwd(), '')

  return {
    define: {
      'import.meta.env.VITE_API_BASE_URL': JSON.stringify(API),
    },
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/api': {
          target: 'http://localhost:5241',
          changeOrigin: true,
        },
        '/uploads': {
          target: 'http://localhost:5241',
          changeOrigin: true,
        },
      },
    },
  }
})
