import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import preact from '@preact/preset-vite';
import type { Plugin as VitePlugin } from 'vite';
import { defineConfig } from 'vite';
import { getTestServerData } from './server/routes/test-server-data';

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

function orcaTestServerDataApi(): VitePlugin {
  return {
    name: 'orca-test-server-data-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/test-server-data', async (req, res) => {
        if (req.method !== 'GET') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Method Not Allowed' }));
          return;
        }

        try {
          const rows = await getTestServerData();
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(rows));
        } catch (error) {
          console.error('[orca] failed to load /api/test-server-data:', error);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Internal Server Error' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [preact(), tailwindcss(), orcaPluginHotReload(), orcaTestServerDataApi()],
  server: {
    fs: { allow: ['..'] },
  },
});
