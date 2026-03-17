import {AuthProviderInterface} from "@/lib/plugin-engine/auth-providers/auth-provider-interface"
import {serverPlugins} from "../../../plugins/plugin-manifest"
import {PluginInterface} from "@/lib/plugin-engine/plugin-interface"
import {InitPluginContext} from "@/lib/plugin-engine/plugin-context"

/**
 * Server side plugin manager. Responsible for loading plugins, managing auth providers, and providing plugin context.
 */
class PluginManager {
    private plugins = new Map<string, any>()
    private authProviders = new Map<string, AuthProviderInterface>()

    // cant be called right away because at this time e.g. InitPluginContext is not initizliaed yet, thats why we init it in the instrumentailization.ts
    async init() {
        console.log("Initializing plugins...")
        const context = new InitPluginContext()

        const installedPlugins: PluginInterface[] = Object.values(serverPlugins)
        for (let plugin of installedPlugins) {
            console.log(`Initializing plugin ${plugin.id}...`)
            await plugin.initPlugin?.(context)

            // Add plugin as auth provider or plugin
            if (plugin.authProvider) this.registerAuthProvider(plugin.authProvider)
            else this.plugins.set(plugin.id, plugin)
        }
    }

    listAuthProviders() {
        return Array.from(this.authProviders.values())
    }

    private registerAuthProvider(authProvider: AuthProviderInterface) {
        const id = authProvider.getId()
        this.authProviders.set(id, authProvider)
    }

    load(id: string) {
        const plugin = serverPlugins[id]
        if (!plugin) throw new Error(`Plugin ${id} not found`)

        return plugin as PluginInterface
    }

}

const globalForPlugins = global as unknown as {
    pluginManager: PluginManager | undefined;
}

export const pluginManager = globalForPlugins.pluginManager ?? new PluginManager()

// In development, save the instance to the global object so it survives HMR
if (process.env.NODE_ENV !== "production") {
    globalForPlugins.pluginManager = pluginManager
}