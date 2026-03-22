import {SidebarSectionTitle} from "./SidebarSectionTitle"
import {DevPluginPanel} from "../DevPluginPanel"
import {SidebarNav} from "./SidebarNav"
import type {HostSidebarItem, PluginLoadInfo} from "../../plugin-engine/load-plugins"
import {Divider} from "../Divider"

type Props = {
    pluginInfos: PluginLoadInfo[],
    items: HostSidebarItem[]
    selectedId: string | null,
    setSelectedId: (id: string) => void,
    loadError: string | null
};

/** Left column shell (border, background, padding). */
export function Sidebar({pluginInfos, items, selectedId, setSelectedId, loadError}: Props) {
    return (
        <aside class="flex w-56 shrink-0 flex-col justify-between bg-primary-surface border-r border-r-primary-outline p-4">
            <div className="flex flex-col">
                <SidebarSectionTitle>Modules</SidebarSectionTitle>
                {loadError ? <div class="mb-2 text-sm text-red-400">{loadError}</div> : null}
                <SidebarNav items={items} selectedId={selectedId} onSelect={setSelectedId}/>

                <Divider/>

                <SidebarSectionTitle>Projects</SidebarSectionTitle>
            </div>

            <DevPluginPanel plugins={pluginInfos}/>
        </aside>
    )
}
