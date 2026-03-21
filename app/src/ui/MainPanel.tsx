import type { ComponentChildren } from 'preact';

type MainPanelProps = {
  children: ComponentChildren;
};

/**
 * Main content column. Utility selectors target markup from dynamically loaded plugins
 * (see plugins/example-plugin) without importing plugin components into the host.
 */
export function MainPanel({ children }: MainPanelProps) {
  return (
    <main class="flex min-w-0 flex-1 flex-col px-8 py-6">
      <div
        class={
          'min-w-0 text-zinc-100 [&_h2]:mt-0 [&_code]:rounded-md [&_code]:bg-zinc-800 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[0.9em] ' +
          '[&_p]:leading-relaxed [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:mb-3 ' +
          '[&_.plugin-example__hint]:max-w-[42rem] [&_.plugin-example__hint]:text-zinc-500 ' +
          '[&_.plugin-example__muted]:text-sm [&_.plugin-example__muted]:text-zinc-500 ' +
          '[&_.plugin-example__error]:text-red-400'
        }
      >
        {children}
      </div>
    </main>
  );
}
