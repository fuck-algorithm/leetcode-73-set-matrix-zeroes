import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/leetcode-73-set-matrix-zeroes/',
  server: {
    port: 45209,
    host: true
  }
})
