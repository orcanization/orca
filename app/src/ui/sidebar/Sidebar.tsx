import {SidebarSectionTitle} from "./SidebarSectionTitle"
import {DevPluginPanel} from "../DevPluginPanel"
import {SidebarNav} from "./SidebarNav"
import type {HostSidebarItem, PluginLoadInfo} from "../../plugin-engine/load-plugins"
import {Divider} from "../Divider"
import {SidebarNavButton} from "./SidebarNavButton"
import {PlusCircle} from "@untitledui/icons"
import {ID_PROJECT_CREATE_SCREEN} from "../projects/project-create"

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
                <SidebarNavButton template={true} active={false} onClick={() => setSelectedId(ID_PROJECT_CREATE_SCREEN)}>
                    <PlusCircle class="group-hover:rotate-180 transition-transform" size=".95rem"/> Create Project
                </SidebarNavButton>
            </div>

            <DevPluginPanel plugins={pluginInfos}/>
        </aside>
    )
}
