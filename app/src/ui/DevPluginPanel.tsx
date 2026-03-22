import type { PluginLoadInfo } from '../plugin-engine/load-plugins';

type DevPluginPanelProps = {
  plugins: PluginLoadInfo[];
};

/** Shows manifest load status per plugin (development only). */
export function DevPluginPanel({ plugins }: DevPluginPanelProps) {
  if (!import.meta.env.DEV) return null;

  return (
    <div class="mb-4 rounded-lg bg-primary-surface border border-primary-outline p-2.5 text-xs">
      <div class="mb-1.5 font-semibold text-blue-400">Dev</div>
      <p class="mb-2 leading-snug text-zinc-500">Run plugin build in watch mode for hot reload.</p>
      <ul class="list-none space-y-0 p-0">
        {plugins.map((p) => (
          <li key={p.id} class="border-t border-zinc-800 py-1.5 first:border-t-0 first:pt-0">
            <span class={p.ok ? 'block font-medium text-green-400' : 'block font-medium text-red-400'}>
              {p.name}
            </span>
            <span class="text-zinc-500">v{p.version}</span>
            {!p.ok && p.error ? (
              <span class="mt-1 block text-[0.72rem] leading-snug text-red-400">{p.error}</span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
