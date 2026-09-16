import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    host: '127.0.0.1'
  },
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('docx-preview') || id.includes('jszip')) {
            return 'docx-engine';
          }
          if (id.includes('jspdf') || id.includes('html2canvas')) {
            return 'pdf-engine';
          }
        }
      }
    }
  }
});
