/** Delegates to `globalThis.__ORCA__.hooks` — aliased as `preact/hooks` in vite.config.ts. */
function gh(): typeof import('preact/hooks') {
  const g = (globalThis as { __ORCA__?: { hooks: typeof import('preact/hooks') } }).__ORCA__;
  if (!g?.hooks) {
    throw new Error('[orca] Host must set globalThis.__ORCA__.hooks before loading plugins (see app/src/main.tsx).');
  }
  return g.hooks;
}

export const useCallback = (...a: Parameters<typeof import('preact/hooks').useCallback>) => gh().useCallback(...a);
export const useContext = (...a: Parameters<typeof import('preact/hooks').useContext>) => gh().useContext(...a);
export const useDebugValue = (...a: Parameters<typeof import('preact/hooks').useDebugValue>) => gh().useDebugValue(...a);
export const useEffect = (...a: Parameters<typeof import('preact/hooks').useEffect>) => gh().useEffect(...a);
export const useErrorBoundary = (...a: Parameters<typeof import('preact/hooks').useErrorBoundary>) =>
  gh().useErrorBoundary(...a);
export const useId = (...a: Parameters<typeof import('preact/hooks').useId>) => gh().useId(...a);
export const useImperativeHandle = (...a: Parameters<typeof import('preact/hooks').useImperativeHandle>) =>
  gh().useImperativeHandle(...a);
export const useLayoutEffect = (...a: Parameters<typeof import('preact/hooks').useLayoutEffect>) =>
  gh().useLayoutEffect(...a);
export const useMemo = (...a: Parameters<typeof import('preact/hooks').useMemo>) => gh().useMemo(...a);
export const useReducer = (...a: Parameters<typeof import('preact/hooks').useReducer>) => gh().useReducer(...a);
export const useRef = (...a: Parameters<typeof import('preact/hooks').useRef>) => gh().useRef(...a);
export const useState = (...a: Parameters<typeof import('preact/hooks').useState>) => gh().useState(...a);
