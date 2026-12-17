import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 4174, strictPort: true },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom/client', 'react-router-dom'],
          apollo: ['@apollo/client'],
          msw: ['msw', 'msw/browser'],
        },
      },
    },
  },
});
