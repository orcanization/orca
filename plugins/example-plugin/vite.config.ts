import fs from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import preact from '@preact/preset-vite';
import type { Plugin as VitePlugin } from 'vite';
import { defineConfig } from 'vite';

const __dirname = dirname(fileURLToPath(import.meta.url));

const preactShim = resolve(__dirname, 'orca-runtime/preact-shim.ts');
const hooksShim = resolve(__dirname, 'orca-runtime/preact-hooks-shim.ts');
const jsxRuntimeShim = resolve(__dirname, 'orca-runtime/preact-jsx-runtime-shim.ts');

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

// JSX + TS; `preact` / hooks / jsx-runtime resolve to shims that use the host’s Preact (see main.tsx).
export default defineConfig({
  plugins: [preact(), copyManifestPlugin()],
  resolve: {
    // Most specific first — a bare `preact` alias would swallow `preact/jsx-runtime`.
    alias: [
      { find: 'preact/jsx-runtime', replacement: jsxRuntimeShim },
      { find: 'preact/hooks', replacement: hooksShim },
      { find: 'preact', replacement: preactShim },
    ],
  },
  build: {
    outDir: resolve(__dirname, '../../app/public/plugins/example-plugin/dist'),
    emptyOutDir: true,
    lib: {
      entry: resolve(__dirname, 'src/index.tsx'),
      formats: ['es'],
      fileName: () => 'plugin.js',
    },
    rollupOptions: {
      // dayjs is bundled; Preact comes from the host at runtime via shims.
    },
  },
});
