import type {PluginContext} from "@orca/plugin-sdk"
import {SidebarSectionTitle} from "@orca/plugin-ui"
import dayjs from "dayjs"
import {useEffect, useState} from "preact/hooks"
import {PuzzlePiece01} from "@untitledui/icons"

/**
 * Optional cleanup — host calls this before hot reload / unload.
 * JSX + hooks use the host Preact via orca-runtime shims (see vite.config.ts alias).
 */
export function activate(context: PluginContext): void | (() => void) {
    const sidebarId = context.registerSidebarItem({
        id: "example-plugin",
        title: "Example plugin",
        icon: PuzzlePiece01,
        render: () => <ExamplePanel api={context.api} permissions={context.permissions}/>,
    })

    return () => {
        console.log("[example-plugin] deactivate (hot reload / unload)", sidebarId)
    }
}

function ExamplePanel({api, permissions,}: {
    api: PluginContext["api"];
    permissions: string[];
}) {
    const [users, setUsers] = useState<Awaited<ReturnType<typeof api.getUsers>> | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false
        api.getUsers()
            .then((nextData) => {
                if (!cancelled) setUsers(nextData)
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
            <SidebarSectionTitle>Example plugin</SidebarSectionTitle>
            <p class="plugin-example__muted">
                Granted permissions:{" "}
                <code>{permissions.length ? permissions.join(", ") : "(none)"}</code>
            </p>
            <p class="plugin-example__hint">
                Data comes from <code>context.api.getUsers()</code> (host server API). Date below uses{" "}
                <code>dayjs</code> bundled with this plugin.
            </p>
            <p class="plugin-example__muted">Now: {dayjs().format("YYYY-MM-DD HH:mm")}</p>
            {error ? <p class="plugin-example__error">{error}</p> : null}

            <SidebarSectionTitle>Registered users</SidebarSectionTitle>
            {users ? (
                users.users.length > 0 ? (
                    users.users.map((user => {
                        return (<p>
                            <strong>{user.displayName}</strong> (@{user.username})
                        </p>)
                    }))
                ) : (
                    <p class="plugin-example__muted">No users registered</p>
                )
            ) : null}
        </div>
    )
}
