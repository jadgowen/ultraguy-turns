import { defineConfig } from 'vite';

// base './' so the build works from any static host path, like the others.
export default defineConfig({
  base: './',
  server: { port: 5177, strictPort: true }, // 5173 is the 2D game's, 5174 3D's, 5175 the cards', 5176 Underdrawn's
  build: { chunkSizeWarningLimit: 1500 },
});
