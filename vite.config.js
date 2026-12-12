import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// base './' => todas las rutas del build son relativas (requisito GitHub Pages)
export default defineConfig({
  base: './',
  plugins: [tailwindcss()],
  build: {
    outDir: 'dist',
    assetsDir: 'bundle',
  },
});
