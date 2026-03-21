/**
 * Shared contract between the dashboard host and plugins.
 * The host implements behavior; plugins only receive this shape at runtime.
 */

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
  /** Called by the host when this item is selected; return Preact nodes. */
  render: () => unknown;
};

/** Minimal API surface plugins use instead of calling fetch directly. */
export type PluginAPI = {
  getData(): Promise<MockDataRow[]>;
};

/** Context passed to each plugin’s activate(). */
export type PluginContext = {
  registerSidebarItem(item: SidebarItem): void;
  api: PluginAPI;
  /**
   * Host’s Preact — use this (and `hooks`) instead of importing `preact` in plugins.
   * A second bundled copy breaks hooks (`__H`) when the host renders plugin UI.
   */
  preact: typeof import('preact');
  hooks: typeof import('preact/hooks');
};
