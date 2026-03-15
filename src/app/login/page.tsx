import {PluginContext} from "@/lib/plugin-engine/plugin-context"
import {pluginManager} from "@/lib/plugin-engine/plugin-manager"

export default async function Page() {
    const authProviders = pluginManager.listAuthProviders()
    const pluginContext = new PluginContext()

    console.log("Auth Providers:", authProviders)
    return (
        <div>
            <h1>Plugins</h1>
            {authProviders.map(authProvider => {
                const pluginComponent = authProvider.getRegisterComponent()
                const LoginComponent = pluginComponent.component
                const props = pluginComponent.getProps?.(pluginContext) ?? {}
                return <LoginComponent key={authProvider.getId()} {...props} />
            })}
        </div>
    )
}
