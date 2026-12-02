import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// `npm run mock`: runs the app on sample data with no Decisions login or proxy.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  server: { port: 5173 },
})
