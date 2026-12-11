import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pages serves project sites from /<repo>/, so the deploy workflow
  // sets VITE_BASE. Local development keeps the root.
  base: process.env.VITE_BASE || '/',
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://127.0.0.1:4000', changeOrigin: true },
      '/positions': { target: 'ws://127.0.0.1:4000', ws: true },
    },
  },
  build: {
    target: 'es2022',
    cssCodeSplit: true,
  },
});
