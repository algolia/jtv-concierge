import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

const entry = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  plugins: [react()],
  server: { host: 'localhost', port: 5173, strictPort: true },
  build: {
    sourcemap: false,
    rollupOptions: {
      input: {
        // Example 1: the embed path (script tag + iframe).
        main: entry('./index.html'),
        // Example 2: the direct React path.
        react: entry('./react.html'),
        // The panel page the loader opens in its iframe.
        frame: entry('./src/embed/frame.html'),
      },
    },
  },
  test: {
    include: ['tests/unit/**/*.test.{ts,tsx}'],
  },
});
