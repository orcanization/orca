import * as hooks from 'preact/hooks';
import * as jsxRuntime from 'preact/jsx-runtime';
import * as preact from 'preact';
import { App } from './App';
import './index.css';

/**
 * Shared Preact for runtime-loaded plugins: their Vite aliases point `preact` / `preact/hooks` /
 * `preact/jsx-runtime` at thin shims that delegate to these modules (see plugins/.../orca-runtime/).
 * Must run before any plugin bundle executes (plugin loads happen later in App — this runs first).
 */
(globalThis as unknown as { __ORCA__: { preact: typeof preact; hooks: typeof hooks; jsxRuntime: typeof jsxRuntime } }).__ORCA__ = {
  preact,
  hooks,
  jsxRuntime,
};

preact.render(<App />, document.getElementById('app')!);
