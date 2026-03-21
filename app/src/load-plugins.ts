import type { PluginContext, SidebarItem } from '@orca/plugin-sdk';
import * as preact from 'preact';
import * as hooks from 'preact/hooks';
import { createHostApi } from './host-api';
import { PLUGIN_ENTRY_URLS } from './plugin-manifest';

type PluginModule = { activate?: (ctx: PluginContext) => void };

/** Resolve manifest paths (e.g. /plugins/...) against Vite’s base URL. */
function absolutePluginUrl(path: string): string {
  const baseUrl = new URL(import.meta.env.BASE_URL, window.location.origin);
  const relative = path.replace(/^\//, '');
  return new URL(relative, baseUrl).href;
}

/**
 * Vite dev server forbids `import()` of files under /public (static-only). Fetching
 * the script and importing from a blob URL loads the same ESM without that check.
 */
async function importPluginBundle(path: string): Promise<PluginModule> {
  const url = absolutePluginUrl(path);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load plugin script (${res.status}): ${url}`);
  }
  const code = await res.text();
  const blob = new Blob([code], { type: 'application/javascript' });
  const blobUrl = URL.createObjectURL(blob);
  try {
    return (await import(/* @vite-ignore */ blobUrl)) as PluginModule;
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

/**
 * Dynamically loads each plugin bundle and runs activate().
 * Extend: add URLs in plugin-manifest.ts; keep bundles in app/public/plugins/.../dist/.
 */
export async function loadPlugins(): Promise<SidebarItem[]> {
  const sidebarItems: SidebarItem[] = [];

  const context: PluginContext = {
    registerSidebarItem(item) {
      sidebarItems.push(item);
    },
    api: createHostApi(),
    preact,
    hooks,
  };

  for (const path of PLUGIN_ENTRY_URLS) {
    const mod = await importPluginBundle(path);
    if (typeof mod.activate === 'function') {
      mod.activate(context);
    }
  }

  return sidebarItems;
}
