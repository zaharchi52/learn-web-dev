import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { mockApiServer } from './server/server.js';

export default defineConfig({
  plugins: [react(), mockApiServer()],
  server: {
    // Bind to IPv4 to avoid localhost/IPv6 connection issues on some Windows setups.
    host: '127.0.0.1',
    port: 3000,
  },
});
