import type { ComponentChildren } from 'preact';

type SidebarProps = {
  children: ComponentChildren;
};

/** Left column shell (border, background, padding). */
export function Sidebar({ children }: SidebarProps) {
  return (
    <aside class="flex w-56 shrink-0 flex-col border-r border-zinc-700/80 bg-zinc-900 p-4">{children}</aside>
  );
}
