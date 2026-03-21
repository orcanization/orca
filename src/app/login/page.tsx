import {PluginContext} from "@/lib/plugin-engine/plugin-context"
import {pluginManager} from "@/lib/plugin-engine/plugin-manager"
import PluginRenderer from "@/lib/plugin-engine/PluginRenderer"

export default async function Page() {
    const authProviders = pluginManager.listAuthProviders()
    const pluginContext = new PluginContext()

    return (
        <div className="flex justify-center">
            <h1 className="font-xl">Auth Providers</h1>
            {authProviders.map(authProvider => {
                const registerScreen = authProvider.getRegisterComponent()
                const props = registerScreen.getProps?.(pluginContext) ?? {}

                return <PluginRenderer key={authProvider.getId() + "-" + registerScreen.getComponent.length} code={registerScreen.getComponent as string}
                                       initialProps={props}/>
            })}
        </div>
    )
}
