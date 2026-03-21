import type { PluginContext } from '@orca/plugin-sdk';
import dayjs from 'dayjs';

/**
 * Entry: the host calls activate() after dynamic import.
 * Use `context.preact` / `context.hooks` only — do not import `preact` here or hooks
 * will hit a different instance than the host (`__H` errors).
 * Optional return: cleanup runs before hot reload / unload (see load-plugins.ts).
 * Extend: register more sidebar items or split views into components.
 */
export function activate(context: PluginContext): void | (() => void) {
  const { h } = context.preact;
  const { useEffect, useState } = context.hooks;

  function ExamplePanel(props: { api: PluginContext['api']; permissions: string[] }) {
    const { api } = props;
    const [rows, setRows] = useState<Awaited<ReturnType<typeof api.getData>>>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
      let cancelled = false;
      api
        .getData()
        .then((data) => {
          if (!cancelled) setRows(data);
        })
        .catch((e: unknown) => {
          if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load data');
        });
      return () => {
        cancelled = true;
      };
    }, [api]);

    return h(
      'div',
      { class: 'plugin-example' },
      h('h2', null, 'Example plugin'),
      h(
        'p',
        { class: 'plugin-example__muted' },
        'Granted permissions: ',
        h('code', null, props.permissions.length ? props.permissions.join(', ') : '(none)'),
      ),
      h(
        'p',
        { class: 'plugin-example__hint' },
        'Data comes from ',
        h('code', null, 'context.api.getData()'),
        ' (host mock DB). Date below uses ',
        h('code', null, 'dayjs'),
        ' bundled with this plugin.',
      ),
      error ? h('p', { class: 'plugin-example__error' }, error) : null,
      h(
        'ul',
        { class: 'plugin-example__list' },
        rows.map((row) =>
          h(
            'li',
            { key: row.id },
            h('strong', null, row.name),
            ' — ',
            row.email,
            h('br', null),
            h(
              'span',
              { class: 'plugin-example__muted' },
              'created: ',
              dayjs(row.createdAt).format('YYYY-MM-DD HH:mm'),
            ),
          ),
        ),
      ),
    );
  }

  const sidebarId = context.registerSidebarItem({
    id: 'example-plugin',
    title: 'Example plugin',
    render: () => h(ExamplePanel, { api: context.api, permissions: context.permissions }),
  });

  return () => {
    console.log('[example-plugin] deactivate (hot reload / unload)', sidebarId);
  };
}
