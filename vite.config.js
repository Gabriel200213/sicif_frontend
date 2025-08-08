import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0', // Permite conexiones externas
    port: 3000,
    strictPort: true, // Fija el puerto 3000
    open: false, // No abre el navegador automáticamente
  },
});