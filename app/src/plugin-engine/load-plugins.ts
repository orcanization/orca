/**
 * Plugin loader: manifest fetch → permission validation (permissions.ts) → script fetch/import.
 *
 * Hot reload (dev): app/vite.config.ts watches `public/plugins/**` and sends `orca:plugin-changed`;
 * App.tsx calls unloadInstances() then loadPlugins() again. Fetch URLs use a `?t=` cache buster in
 * DEV so blob `import()` picks up new code after `vite build --watch` on a plugin.
 *
 * Dev workflow: terminal A `npm run dev` (root), terminal B `npm run dev:plugin` (or `build:watch` in the plugin workspace).
 */
import type {MockDataRow, PluginContext, PluginManifest, SidebarItem} from "@orca/plugin-sdk"
import * as preact from "preact"
import * as hooks from "preact/hooks"
import {createHostApi} from "./host-api"
import {PLUGIN_MANIFEST_URLS} from "./plugin-manifest"
import {validateManifestPermissions} from "./permissions"

/** Sidebar item plus owning plugin (host-only — used for hot reload bookkeeping). */
export type HostSidebarItem = SidebarItem & { pluginId: string };

export type PluginRuntimeRecord = {
    cleanup?: () => void;
};

export type PluginLoadInfo = {
    id: string;
    name: string;
    version: string;
    ok: boolean;
    error?: string;
};

export type LoadPluginsResult = {
    items: HostSidebarItem[];
    instances: PluginRuntimeRecord[];
    infos: PluginLoadInfo[];
};

export type LoadPluginsOptions = {
    serverData: MockDataRow[];
};

type PluginModule = {
    activate?: (ctx: PluginContext) => void | (() => void);
};

/** Call before reloading — runs optional deactivate callbacks from plugins. */
export function unloadInstances(instances: PluginRuntimeRecord[]): void {
    for (const r of instances) {
        r.cleanup?.()
    }
}

/** Resolve paths like `/plugins/...` against Vite base URL. */
function absolutePublicUrl(path: string): string {
    const baseUrl = new URL(import.meta.env.BASE_URL, window.location.origin)
    const relative = path.replace(/^\//, "")
    return new URL(relative, baseUrl).href
}

/** `./dist/plugin.js` relative to manifest.json → absolute URL for fetch/import. */
function resolveEntryUrl(manifestUrl: string, entry: string): string {
    const manifestAbs = absolutePublicUrl(manifestUrl.replace(/^\//, ""))
    const base = new URL("./", manifestAbs)
    return new URL(entry.replace(/^\.\//, ""), base).href
}

function cacheBust(url: string): string {
    if (!import.meta.env.DEV) return url
    const u = new URL(url)
    u.searchParams.set("t", String(Date.now()))
    return u.href
}

async function fetchJson<T>(url: string): Promise<T> {
    const res = await fetch(cacheBust(url))
    if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`)
    }
    return res.json() as Promise<T>
}

/**
 * Vite dev server forbids `import()` of files under /public. Fetch + blob import avoids that.
 * Cache bust (dev only) forces a fresh module after `vite build --watch`.
 */
async function importPluginBundle(entryUrl: string): Promise<PluginModule> {
    const res = await fetch(cacheBust(entryUrl))
    if (!res.ok) {
        throw new Error(`Failed to load plugin script (${res.status}): ${entryUrl}`)
    }
    const code = await res.text()
    const blob = new Blob([code], {type: "application/javascript"})
    const blobUrl = URL.createObjectURL(blob)
    try {
        return (await import(/* @vite-ignore */ blobUrl)) as PluginModule
    } finally {
        URL.revokeObjectURL(blobUrl)
    }
}

/**
 * Loads every manifest in PLUGIN_MANIFEST_URLS, validates permissions, then runs activate().
 * Hot reload: the Vite plugin fires `orca:plugin-changed` → App calls this again after unloadInstances().
 */
export async function loadPlugins(options: LoadPluginsOptions): Promise<LoadPluginsResult> {
    const items: HostSidebarItem[] = []
    const instances: PluginRuntimeRecord[] = []
    const infos: PluginLoadInfo[] = []

    for (const manifestPath of PLUGIN_MANIFEST_URLS) {
        const loadInfo = await loadPluginFromManifest(manifestPath, items, instances, options)
        infos.push(loadInfo)
    }

    return {items, instances, infos}
}

/**
 * Loads a single plugin from manifest URL: fetch manifest → validate permissions → fetch+import bundle → activate.
 * On success, adds sidebar items to `items` and cleanup callback to `instances`. On failure, returns
 * info with `ok: false` and error message.
 * @param manifestPath URL path to manifest.json (e.g. `/plugins/my-plugin/manifest.json`), relative to Vite base.
 * @param items
 * @param instances
 */
async function loadPluginFromManifest(
    manifestPath: string,
    items: HostSidebarItem[],
    instances: PluginRuntimeRecord[],
    options: LoadPluginsOptions,
): Promise<PluginLoadInfo> {
    const manifestUrl = absolutePublicUrl(manifestPath.replace(/^\//, ""))
    let manifest: PluginManifest
    try {
        manifest = await fetchJson<PluginManifest>(manifestUrl)
    } catch (e) {
        const msg = e instanceof Error ? e.message : "Failed to fetch manifest"
        console.error("[orca] manifest load failed:", manifestPath, msg)
        return {
            id: manifestPath,
            name: manifestPath,
            version: "?",
            ok: false,
            error: msg,
        }
    }

    const permCheck = validateManifestPermissions(manifest.permissions ?? [])
    if (!permCheck.ok) {
        console.warn("[orca] permission validation failed:", manifest.id, permCheck.reason)
        return {
            id: manifest.id,
            name: manifest.name,
            version: manifest.version,
            ok: false,
            error: permCheck.reason,
        }
    }

    try {
        const entryHref = resolveEntryUrl(manifestPath, manifest.entry)
        const mod = await importPluginBundle(entryHref)

        const context: PluginContext = {
            pluginId: manifest.id,
            permissions: [...manifest.permissions],
            registerSidebarItem(item) {
                items.push({...item, pluginId: manifest.id})
                return item.id
            },
            api: createHostApi(manifest.permissions, {serverData: options.serverData}),
            preact,
            hooks,
        }

        const result = mod.activate?.(context)
        instances.push({
            cleanup: typeof result === "function" ? result : undefined,
        })

        if (import.meta.env.DEV) {
            console.log("[orca] plugin activated:", manifest.id, manifest.permissions)
        }
        return {
            id: manifest.id,
            name: manifest.name,
            version: manifest.version,
            ok: true,
        }
    } catch (e) {
        const msg = e instanceof Error ? e.message : String(e)
        console.error("[orca] plugin activate failed:", manifest.id, msg)
        return {
            id: manifest.id,
            name: manifest.name,
            version: manifest.version,
            ok: false,
            error: msg,
        }
    }
}
