import {loadPluginOnServer} from "@/lib/plugin-engine/loader-server"
import {PluginContext} from "@/lib/plugin-engine/plugin-context"

export default async function Page() {
    const plugin = loadPluginOnServer("team-status-plugin")
    const pluginComponent = plugin.component
    const api = new PluginContext()

    const Component = pluginComponent.component
    const props = await pluginComponent.getProps?.(api) ?? {}

    return (
        <div>
            <h1>Plugins</h1>
            <Component {...props}/>
        </div>
    )
}
