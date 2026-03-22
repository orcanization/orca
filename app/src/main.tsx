import * as hooks from 'preact/hooks';
import * as jsxRuntime from 'preact/jsx-runtime';
import * as preact from 'preact';
import { App } from './App';
import type { MockDataRow } from '@orca/plugin-sdk';
import './index.css';

/**
 * Shared Preact for runtime-loaded plugins: their Vite aliases point `preact` / `preact/hooks` /
 * `preact/jsx-runtime` at thin shims that delegate to these modules (see plugins/.../orca-runtime/).
 * Must run before any plugin bundle executes (plugin loads happen later in App — this runs first).
 */
(globalThis as unknown as { __ORCA__: { preact: typeof preact; hooks: typeof hooks; jsxRuntime: typeof jsxRuntime } }).__ORCA__ =
  { preact, hooks, jsxRuntime };

async function fetchServerData(): Promise<MockDataRow[]> {
  const res = await fetch('/api/test-server-data');
  if (!res.ok) {
    throw new Error(`Failed to fetch server data (${res.status})`);
  }
  return (await res.json()) as MockDataRow[];
}

async function bootstrap() {
  let serverData: MockDataRow[] = [];
  try {
    serverData = await fetchServerData();
  } catch (error) {
    console.error('[orca] using empty server data fallback:', error);
  }

  preact.render(<App serverData={serverData} />, document.getElementById('app')!);
}

void bootstrap();
