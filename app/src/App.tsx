import type {ComponentChildren} from "preact"
import {useCallback, useEffect, useRef, useState} from "preact/hooks"
import type {MockDataRow} from "@orca/plugin-sdk"
import type {HostSidebarItem, PluginLoadInfo, PluginRuntimeRecord} from "./plugin-engine/load-plugins"
import {loadPlugins, unloadInstances} from "./plugin-engine/load-plugins"
import {AppLayout, MainPanel, Sidebar} from "./ui"

type AppProps = {
    serverData: MockDataRow[];
}

export function App({serverData}: AppProps) {
    const [items, setItems] = useState<HostSidebarItem[]>([])
    const [pluginInfos, setPluginInfos] = useState<PluginLoadInfo[]>([])
    const [selectedId, setSelectedId] = useState<string | null>(null)
    const [loadError, setLoadError] = useState<string | null>(null)

    const instancesRef = useRef<PluginRuntimeRecord[]>([])

    const runLoad = useCallback(async () => {
        setLoadError(null)
        unloadInstances(instancesRef.current)
        instancesRef.current = []
        try {
            const {items: next, instances, infos} = await loadPlugins({serverData})
            instancesRef.current = instances
            setItems(next)
            setPluginInfos(infos)
            setSelectedId((prev) => {
                if (prev && next.some((i) => i.id === prev)) return prev
                return next[0]?.id ?? null
            })
        } catch (e: unknown) {
            setLoadError(e instanceof Error ? e.message : "Failed to load plugins")
        }
    }, [serverData])

    useEffect(() => {
        void runLoad()
    }, [runLoad])

    useEffect(() => {
        const hot = import.meta.hot
        if (!hot) return
        const handler = () => {
            void runLoad()
        }
        hot.on("orca:plugin-changed", handler)
        return () => hot.off("orca:plugin-changed", handler)
    }, [runLoad])

    const selected = items.find((i) => i.id === selectedId) ?? null

    const mainContent: ComponentChildren = selected ? (
        (selected.render() as ComponentChildren)
    ) : (
        <p class="text-zinc-500">{items.length ? "Select a plugin" : "No plugins loaded."}</p>
    )

    return (
        <AppLayout
            sidebar={<Sidebar loadError={loadError}
                              setSelectedId={setSelectedId}
                              selectedId={selectedId}
                              pluginInfos={pluginInfos}
                              items={items}
            />}
            main={<MainPanel>{mainContent}</MainPanel>}
        />
    )
}
