import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' makes the build work from any folder: GitHub Pages, a Kazakh hosting panel, or a domain root.
export default defineConfig({
  plugins: [react()],
  base: './',
});
