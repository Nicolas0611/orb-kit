import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Builds the npm package: one ES module, React and three.js left to the app.
export default defineConfig({
  plugins: [react()],
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    // Leave minifying to the app's bundler, so stack traces stay readable.
    minify: false,
    target: 'es2020',
    lib: {
      entry: 'src/lib/index.ts',
      formats: ['es'],
      fileName: 'index',
    },
    rolldownOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/, /^three($|\/)/],
      // The orb uses effects and the DOM, so frameworks with server
      // components (Next.js app router) must render it on the client.
      output: { banner: "'use client';" },
    },
  },
})
