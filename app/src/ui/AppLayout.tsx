import type { ComponentChildren } from 'preact';

type AppLayoutProps = {
  sidebar: ComponentChildren;
  main: ComponentChildren;
};

/** Root split: fixed-width sidebar + flexible main area. */
export function AppLayout({ sidebar, main }: AppLayoutProps) {
  return (
    <div class="flex min-h-screen">
      {sidebar}
      {main}
    </div>
  );
}
