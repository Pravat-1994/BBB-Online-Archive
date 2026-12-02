import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // No proxy in production. Decisions serves the app from /onlinearchive/.
  base: 'onlinearchive/',
})
