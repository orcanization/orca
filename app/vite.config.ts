import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import preact from '@preact/preset-vite';
import type { Plugin as VitePlugin } from 'vite';
import { defineConfig } from 'vite';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

/**
 * Watches app/public/plugins/** and notifies the client so plugins can reload in dev.
 * Pair with: `npm run build:watch -w @orca/example-plugin` (or another plugin workspace).
 */
function orcaPluginHotReload(): VitePlugin {
  return {
    name: 'orca-plugin-hot-reload',
    apply: 'serve',
    configureServer(server) {
      const pluginsRoot = resolve(__dirname, 'public/plugins');
      server.watcher.add(pluginsRoot);

      const maybeReload = (filePath: string) => {
        const norm = filePath.split('\\').join('/');
        if (!norm.includes('public/plugins/')) return;
        if (!norm.endsWith('plugin.js') && !norm.endsWith('manifest.json')) return;
        const m = norm.match(/public\/plugins\/([^/]+)\//);
        const pluginId = m?.[1];
        server.hot.send('orca:plugin-changed', { pluginId });
        console.log('[orca] plugin files changed → notify client', pluginId ?? filePath);
      };

      server.watcher.on('change', maybeReload);
      server.watcher.on('add', maybeReload);
    },
  };
}

export default defineConfig({
  plugins: [preact(), tailwindcss(), orcaPluginHotReload()],
  server: {
    fs: { allow: ['..'] },
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
