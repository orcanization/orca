import type { SidebarItem } from '@orca/plugin-sdk';
import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { loadPlugins } from './load-plugins';

export function App() {
  const [items, setItems] = useState<SidebarItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadPlugins()
      .then((loaded) => {
        if (cancelled) return;
        setItems(loaded);
        setSelectedId((prev) => prev ?? loaded[0]?.id ?? null);
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setLoadError(e instanceof Error ? e.message : 'Failed to load plugins');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const selected = items.find((i) => i.id === selectedId) ?? null;

  return (
    <div class="layout">
      <aside class="sidebar">
        <div class="sidebar__title">Plugins</div>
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
          // Host renders whatever the plugin registered (Preact-compatible).
          <div class="main__content">{selected.render() as ComponentChildren}</div>
        ) : (
          <p class="main__empty">{items.length ? 'Select a plugin' : 'No plugins loaded.'}</p>
        )}
      </main>
    </div>
  );
}
