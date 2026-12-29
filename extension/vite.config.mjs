import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 8080,
  },
  build: {
    // Keep the same output folder as the previous react-scripts setup,
    // so the existing deployment workflow (zip of build/) keeps working.
    outDir: 'build',
  },
})
