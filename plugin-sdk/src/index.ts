/**
 * Shared contract between the dashboard host and plugins.
 * The host implements behavior; plugins only receive this shape at runtime.
 */

/** Declared in each plugin’s manifest.json — host validates before activate(). */
export type PluginManifest = {
  id: string;
  name: string;
  version: string;
  /** Relative to the manifest file (e.g. "./dist/plugin.js"). */
  entry: string;
  permissions: string[];
};

/** One row of mock “database” data exposed through the host API. */
export type MockDataRow = {
  id: string;
  name: string;
  email: string;
  /** ISO 8601 timestamp string */
  createdAt: string;
};

/** Sidebar entry registered by a plugin. */
export type SidebarItem = {
  id: string;
  title: string;
  icon: string;
  /** Called by the host when this item is selected; return Preact nodes. */
  render: () => unknown;
};

/** Minimal API surface plugins use instead of calling fetch directly. */
export type PluginAPI = {
  getData(): Promise<MockDataRow[]>;
};

/** Optional return from activate() — host calls this before unloading / hot reload. */
export type PluginDeactivate = () => void;

/** Context passed to each plugin’s activate(). */
export type PluginContext = {
  /** Same as manifest.id — use when registering resources tied to this plugin. */
  pluginId: string;
  /** Permissions granted after manifest validation (subset of manifest.permissions). */
  permissions: string[];
  registerSidebarItem(item: SidebarItem): string;
  api: PluginAPI;
  /**
   * Host’s Preact — use this (and `hooks`) instead of importing `preact` in plugins.
   * A second bundled copy breaks hooks (`__H`) when the host renders plugin UI.
   */
  preact: typeof import('preact');
  hooks: typeof import('preact/hooks');
};

/**
 * Well-known permission strings (host must implement the same set).
 * Extend: add a constant here and implement the check in the host’s createHostApi().
 */
export const PERMISSION_READ_DATA = 'read:data' as const;

export type KnownPermission = typeof PERMISSION_READ_DATA;
