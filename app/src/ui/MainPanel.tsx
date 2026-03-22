import type {ComponentChildren} from "preact"

type MainPanelProps = {
    children: ComponentChildren;
};

/**
 * Main content column. Utility selectors target markup from dynamically loaded plugins
 * (see plugins/example-plugin) without importing plugin components into the host.
 */
export function MainPanel({children}: MainPanelProps) {
    return (
        <main class="flex min-w-0 flex-1 flex-col px-8 py-6">
            <div class="min-w-0">
                {children}
            </div>
        </main>
    )
}
