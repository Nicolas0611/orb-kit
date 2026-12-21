/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The playground (npm run dev / build:demo) and the unit tests.
// The published library is built by vite.lib.config.ts.
export default defineConfig({
  plugins: [react()],
  server: { port: 5183, strictPort: true },
  build: { outDir: 'demo-dist' },
  test: {
    environment: 'jsdom',
    setupFiles: ['./test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/lib/**/*.{ts,tsx}'],
      exclude: ['src/lib/**/*.test.{ts,tsx}', 'src/lib/index.ts', 'src/lib/core/shaders/**', 'src/lib/types/**'],
    },
  },
})
