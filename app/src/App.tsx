import type { ComponentChildren } from 'preact';
import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { HostSidebarItem, PluginLoadInfo, PluginRuntimeRecord } from './load-plugins';
import { loadPlugins, unloadInstances } from './load-plugins';

export function App() {
  const [items, setItems] = useState<HostSidebarItem[]>([]);
  const [pluginInfos, setPluginInfos] = useState<PluginLoadInfo[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const instancesRef = useRef<PluginRuntimeRecord[]>([]);

  const runLoad = useCallback(async () => {
    setLoadError(null);
    unloadInstances(instancesRef.current);
    instancesRef.current = [];
    try {
      const { items: next, instances, infos } = await loadPlugins();
      instancesRef.current = instances;
      setItems(next);
      setPluginInfos(infos);
      setSelectedId((prev) => {
        if (prev && next.some((i) => i.id === prev)) return prev;
        return next[0]?.id ?? null;
      });
    } catch (e: unknown) {
      setLoadError(e instanceof Error ? e.message : 'Failed to load plugins');
    }
  }, []);

  useEffect(() => {
    void runLoad();
  }, [runLoad]);

  /** Hot reload: Vite server sends this when public/plugins/** changes (dev only). */
  useEffect(() => {
    const hot = import.meta.hot;
    if (!hot) return;
    const handler = () => {
      void runLoad();
    };
    hot.on('orca:plugin-changed', handler);
    return () => hot.off('orca:plugin-changed', handler);
  }, [runLoad]);

  const selected = items.find((i) => i.id === selectedId) ?? null;

  return (
    <div class="layout">
      <aside class="sidebar">
        <div class="sidebar__title">Plugins</div>
        {import.meta.env.DEV ? (
          <div class="sidebar__dev">
            <div class="sidebar__dev-title">Dev</div>
            <p class="sidebar__dev-hint">Run plugin build in watch mode for hot reload.</p>
            <ul class="sidebar__dev-list">
              {pluginInfos.map((p) => (
                <li key={p.id} class={p.ok ? 'sidebar__dev-item is-ok' : 'sidebar__dev-item is-err'}>
                  <span class="sidebar__dev-name">{p.name}</span>
                  <span class="sidebar__dev-ver">v{p.version}</span>
                  {!p.ok && p.error ? <span class="sidebar__dev-err">{p.error}</span> : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {loadError ? <div class="sidebar__error">{loadError}</div> : null}
        <nav class="sidebar__nav">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              class={item.id === selectedId ? 'sidebar__link is-active' : 'sidebar__link'}
              onClick={() => setSelectedId(item.id)}
            >
              {item.title}
            </button>
          ))}
        </nav>
      </aside>
      <main class="main">
        {selected ? (
          <div class="main__content">{selected.render() as ComponentChildren}</div>
        ) : (
          <p class="main__empty">{items.length ? 'Select a plugin' : 'No plugins loaded.'}</p>
        )}
      </main>
    </div>
  );
}
