import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

const proxy = { '/api': { target: 'http://127.0.0.1:5227', changeOrigin: true, configure: replyWhenBackendIsDown } }

// Vite answers 500 by default, which would look like a failure inside the backend.
function replyWhenBackendIsDown(server) {
  server.on('error', (error, request, response) => {
    if (response.headersSent || !response.writeHead) return
    response.writeHead(502, { 'Content-Type': 'text/plain' }).end('Backend is not reachable')
  })
}

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { port: 5173, proxy },
  preview: { proxy },
  build: { chunkSizeWarningLimit: 700 },
})
