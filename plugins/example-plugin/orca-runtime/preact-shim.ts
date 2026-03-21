/**
 * Delegates to `globalThis.__ORCA__.preact` so the plugin bundle does not include a second Preact.
 * Aliased as `preact` in vite.config.ts — use normal JSX / `import { h } from 'preact'`.
 */
function gp(): typeof import('preact') {
  const g = (globalThis as { __ORCA__?: { preact: typeof import('preact') } }).__ORCA__;
  if (!g?.preact) {
    throw new Error('[orca] Host must set globalThis.__ORCA__.preact before loading plugins (see app/src/main.tsx).');
  }
  return g.preact;
}

export const Component = gp().Component;
export const Fragment = gp().Fragment;
export const cloneElement = (...args: Parameters<typeof import('preact').cloneElement>) => gp().cloneElement(...args);
export const createContext = gp().createContext;
export const createElement = (...args: Parameters<typeof import('preact').createElement>) => gp().createElement(...args);
export const createRef = gp().createRef;
export const h = (...args: Parameters<typeof import('preact').h>) => gp().h(...args);
export const hydrate = (...args: Parameters<typeof import('preact').hydrate>) => gp().hydrate(...args);
export const isValidElement = gp().isValidElement;
export const options = gp().options;
export const render = (...args: Parameters<typeof import('preact').render>) => gp().render(...args);
export const toChildArray = gp().toChildArray;
