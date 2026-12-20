import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Forward API calls to Express, so no CORS setup is needed in development.
    proxy: { '/api': 'http://localhost:5000' },
  },
});
