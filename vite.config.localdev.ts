import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        // http://localhost:5173/#/library -> /onlinearchive/#/library (the browser keeps the #hash).
        name: 'redirect-root-to-base',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            if (req.url === '/' || req.url === '/index.html') {
              res.statusCode = 302
              res.setHeader('Location', '/onlinearchive/')
              res.end()
              return
            }
            next()
          })
        },
      },
    ],
    base: 'onlinearchive/',
    server: {
      proxy: {
        '/decisionsproxy': {
          target: env.VITE_DEC_PORTAL_FOR_PROXY,
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/decisionsproxy/, ''),
        },
      },
    },
  }
})
