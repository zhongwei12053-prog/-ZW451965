import { defineConfig } from 'vite';

export default defineConfig({
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    lib: { entry: 'opening.jsx', name: 'PortfolioOpening', formats: ['iife'], fileName: () => 'opening.js' },
    outDir: '..',
    emptyOutDir: false
  }
});


