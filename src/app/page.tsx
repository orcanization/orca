import {PluginContext} from "@/lib/plugin-engine/plugin-context"
import {pluginManager} from "@/lib/plugin-engine/plugin-manager"

export default async function Page() {
    const plugin = pluginManager.load("team-status-plugin")
    const pluginComponent = plugin.component
    if (!pluginComponent) throw new Error("Plugin does not have a component")
    const api = new PluginContext()

    const Component = pluginComponent.getComponent
    const props = await pluginComponent.getProps?.(api) ?? {}

    return (
        <div>
            <h1>Plugins</h1>
            <Component {...props}/>
        </div>
    )
}
