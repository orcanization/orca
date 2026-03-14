import {loadPluginOnServer} from "@/lib/plugin-engine/loader-server"

export default async function Page() {
    const plugin = await loadPluginOnServer("spinner-plugin")
    const Component = plugin.component
    return (
        <div>
            <h1>Plugins</h1>
            <Component/>
        </div>
    )
}
