import {PluginContext} from "@/lib/plugin-engine/plugin-context"
import {pluginManager} from "@/lib/plugin-engine/plugin-manager"
import PluginRenderer from "@/lib/plugin-engine/PluginRenderer"
import {PluginComponentCompiled} from "@/lib/plugin-engine/plugin-interface"

export default async function Page() {
    const authProviders = pluginManager.listAuthProviders()
    const pluginContext = new PluginContext()

    console.log("Auth Providers:", authProviders)
    return (
        <div>
            <h1>Auth Providers</h1>
            {authProviders.map(authProvider => {
                const registerScreen = authProvider.getRegisterComponent() as PluginComponentCompiled<{}>
                const props = registerScreen.getProps?.(pluginContext) ?? {}

                return <PluginRenderer key={authProvider.getId()} code={registerScreen.getComponent as string} initialProps={props}></PluginRenderer>
            })}
        </div>
    )
}
