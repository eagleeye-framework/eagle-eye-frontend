import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'EAGLE_EYE_')
  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: env.EAGLE_EYE_GATEWAY_PROXY_TARGET || 'http://127.0.0.1:9080',
          changeOrigin: true,
        },
      },
    },
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: { groups: [{ name: 'map', test: /maplibre-gl/ }] },
        },
      },
    },
  }
})
