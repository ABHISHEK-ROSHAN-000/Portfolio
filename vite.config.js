import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    host: '127.0.0.1',
    proxy: {
      // Same-origin proxy for hotlinked media so WebGL textures / GLB / fetch JSON are not CORS-tainted.
      // Swap MEDIA_BASE (src/lib/asset.js) to your own asset host when replacing the media.
      '/ref': {
        target: 'https://artefakt.mov',
        changeOrigin: true,
        secure: true,
        rewrite: path => path.replace(/^\/ref/, ''),
      },
    },
  },
})
