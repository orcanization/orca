import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Single ESM bundle under app/public so the host can load it at runtime.
// No Preact in the bundle — UI uses the host’s `context.preact` / `context.hooks`.
// Extend: add more plugins with their own package + output dir under public/plugins/.
export default defineConfig({
  plugins: [],
  build: {
    outDir: resolve(__dirname, '../../app/public/plugins/example-plugin/dist'),
    emptyOutDir: true,
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      formats: ['es'],
      fileName: () => 'plugin.js',
    },
    rollupOptions: {
      // Bundle Preact + dayjs into plugin.js (no shared runtime in this demo).
    },
  },
});
