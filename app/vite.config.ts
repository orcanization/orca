import preact from '@preact/preset-vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [preact()],
  server: {
    // Allow reading workspace packages during dev.
    fs: { allow: ['..'] },
  },
});
