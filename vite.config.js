import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react()],
  build: {
    // Split large vendor libs into their own cached chunks so they
    // aren't re-downloaded whenever app code changes, and so no single
    // chunk keeps growing as more sections/media get added over time.
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react':  ['react', 'react-dom', 'react-router-dom'],
          'vendor-motion':  ['framer-motion'],
          'vendor-three':  ['three'],
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
  resolve: {
    alias: {
      '@':           path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@pages':      path.resolve(__dirname, './src/pages'),
      '@hooks':      path.resolve(__dirname, './src/hooks'),
      '@contexts':   path.resolve(__dirname, './src/contexts'),
      '@data':       path.resolve(__dirname, './src/data'),
      '@utils':      path.resolve(__dirname, './src/utils'),
      '@styles':     path.resolve(__dirname, './src/styles'),
      '@animations': path.resolve(__dirname, './src/animations'),
      '@constants':  path.resolve(__dirname, './src/constants'),
    },
  },
})
