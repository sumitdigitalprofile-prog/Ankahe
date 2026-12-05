import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwind()],
    server: {
      host: 'localhost', port: 5173, strictPort: true,
      proxy: { '/api': { target: env.ANKAHE_API_TARGET || 'http://127.0.0.1:' + (env.PORT || '3001') } },
    },
  }
})
