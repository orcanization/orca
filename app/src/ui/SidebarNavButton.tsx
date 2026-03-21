import type { ComponentChildren } from 'preact';

type SidebarNavButtonProps = {
  active: boolean;
  onClick: () => void;
  children: ComponentChildren;
};

export function SidebarNavButton({ active, onClick, children }: SidebarNavButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      class={
        active
          ? 'rounded-md border border-blue-500 bg-blue-950/50 px-2.5 py-2 text-left text-sm text-white transition-colors'
          : 'rounded-md border border-transparent px-2.5 py-2 text-left text-sm text-zinc-300 transition-colors hover:bg-zinc-800'
      }
    >
      {children}
    </button>
  );
}
