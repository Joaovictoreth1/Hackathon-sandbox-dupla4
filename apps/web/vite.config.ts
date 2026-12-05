import tailwind from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/Hackathon-sandbox-dupla4/',
  plugins: [react(), tailwind()],
  server: {
    proxy: {
      '/api': {
        target: 'https://hacktowncredback2026-sandbox.mxapps.io/rest/digitalbanking/v1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});
