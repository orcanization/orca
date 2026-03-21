/** Delegates to `globalThis.__ORCA__.jsxRuntime` — aliased as `preact/jsx-runtime` for the automatic JSX transform. */
function gj(): typeof import('preact/jsx-runtime') {
  const g = (globalThis as { __ORCA__?: { jsxRuntime: typeof import('preact/jsx-runtime') } }).__ORCA__;
  if (!g?.jsxRuntime) {
    throw new Error('[orca] Host must set globalThis.__ORCA__.jsxRuntime before loading plugins (see app/src/main.tsx).');
  }
  return g.jsxRuntime;
}

export const jsx = (...a: Parameters<typeof import('preact/jsx-runtime').jsx>) => gj().jsx(...a);
export const jsxs = (...a: Parameters<typeof import('preact/jsx-runtime').jsxs>) => gj().jsxs(...a);
export const jsxDEV = (...a: Parameters<typeof import('preact/jsx-runtime').jsxDEV>) => gj().jsxDEV(...a);
export const jsxEscape = gj().jsxEscape;
export const jsxTemplate = gj().jsxTemplate;
export const jsxAttr = gj().jsxAttr;
export const Fragment = gj().Fragment;

export type { JSX } from 'preact';
