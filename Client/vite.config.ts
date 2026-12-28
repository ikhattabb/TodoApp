import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: { '/api': 'http://localhost:5000' },
  },
  // Only generated files belong in wwwroot. The data file lives outside it.
  build: { outDir: '../TodoApi/wwwroot', emptyOutDir: true },
})
