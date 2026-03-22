import type { ComponentChildren } from 'preact';

/** Uppercase section label for the sidebar. */
export function SidebarSectionTitle({ children }: { children: ComponentChildren }) {
  return (
    <div class="mb-3 text-xs font-semibold uppercase tracking-wide text-zinc-500">{children}</div>
  );
}
