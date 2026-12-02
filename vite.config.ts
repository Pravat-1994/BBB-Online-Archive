import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Default config (plain `vite`). The npm scripts use the mode-specific configs.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
})
