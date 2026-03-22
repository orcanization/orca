import type {PluginContext} from "@orca/plugin-sdk"
import dayjs from "dayjs"
import {useEffect, useState} from "preact/hooks"

/**
 * Optional cleanup — host calls this before hot reload / unload.
 * JSX + hooks use the host Preact via orca-runtime shims (see vite.config.ts alias).
 */
export function activate(context: PluginContext): void | (() => void) {
    const sidebarId = context.registerSidebarItem({
        id: "example-plugin",
        title: "Example plugin",
        render: () => <ExamplePanel api={context.api} permissions={context.permissions}/>,
    })

    return () => {
        console.log("[example-plugin] deactivate (hot reload / unload)", sidebarId)
    }
}

function ExamplePanel({
                          api,
                          permissions,
                      }: {
    api: PluginContext["api"];
    permissions: string[];
}) {
    const [rows, setRows] = useState<Awaited<ReturnType<typeof api.getData>>>([])
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false
        api
            .getData()
            .then((data) => {
                if (!cancelled) setRows(data)
            })
            .catch((e: unknown) => {
                if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load data")
            })
        return () => {
            cancelled = true
        }
    }, [api])

    return (
        <div class="plugin-example">
            <h2>Example plugin</h2>
            <p class="plugin-example__muted">
                Granted permissions:{" "}
                <code>{permissions.length ? permissions.join(", ") : "(none)"}</code>
            </p>
            <p class="plugin-example__hint">
                Data comes from <code>context.api.getData()</code> (host server API). Date below uses{" "}
                <code>dayjs</code> bundled with this plugin.
            </p>
            {error ? <p class="plugin-example__error">{error}</p> : null}
            <ul class="plugin-example__list">
                {rows.map((row) => (
                    <li key={row.id}>
                        <strong>{row.name}</strong> — {row.email}
                        <br/>
                        <span class="plugin-example__muted">
              created: {dayjs(row.createdAt).format("YYYY-MM-DD HH:mm")}
            </span>
                    </li>
                ))}
            </ul>
        </div>
    )
}
