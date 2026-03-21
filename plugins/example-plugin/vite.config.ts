import fs from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin as VitePlugin } from 'vite';
import { defineConfig } from 'vite';

const __dirname = dirname(fileURLToPath(import.meta.url));

/** Copy manifest.json next to dist/ so the host can fetch it before loading the bundle. */
function copyManifestPlugin(): VitePlugin {
  return {
    name: 'orca-copy-plugin-manifest',
    closeBundle() {
      const destDir = resolve(__dirname, '../../app/public/plugins/example-plugin');
      fs.mkdirSync(destDir, { recursive: true });
      fs.copyFileSync(resolve(__dirname, 'manifest.json'), resolve(destDir, 'manifest.json'));
    },
  };
}

// Single ESM bundle under app/public so the host can load it at runtime.
// No Preact in the bundle — UI uses the host’s `context.preact` / `context.hooks`.
// Extend: add more plugins with their own package + output dir under public/plugins/.
export default defineConfig({
  plugins: [copyManifestPlugin()],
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
