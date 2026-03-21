import {AuthProviderInterface} from "@/lib/plugin-engine/auth-providers/auth-provider-interface"
import {PluginInterface} from "@/lib/plugin-engine/plugin-interface"
import {InitPluginContext} from "@/lib/plugin-engine/plugin-context"
import {mkdir, readdir} from "node:fs/promises"
import path from "node:path"
import {copyFileSync, existsSync} from "node:fs"
import importDyn from "@/lib/utils/import-dyn"

/**
 * Server side plugin manager. Responsible for loading plugins, managing auth providers, and providing plugin context.
 */
class PluginManager {
    private pluginsDir = "plugins"

    private clientDir = path.join("public", "plugins")
    private serverDir = path.join(".orca", "plugins")

    private pluginImports = new Map<string, any>()
    private plugins = new Map<string, PluginInterface>()
    private authProviders = new Map<string, AuthProviderInterface>()

    // cant be called right away because at this time e.g. InitPluginContext is not initizliaed yet, thats why we init it in the instrumentailization.ts
    async init() {
        console.log("Initializing plugins...")

        if (!existsSync(this.clientDir)) await mkdir(this.clientDir, {recursive: true})
        if (!existsSync(this.serverDir)) await mkdir(this.serverDir, {recursive: true})

        const plugins = await readdir(this.pluginsDir, {recursive: false})

        for (let plugin of plugins) {
            if (plugin === "plugin-manifest.ts") continue

            const pluginImport = this.loadPluginImport(plugin)
            const pluginInstance = pluginImport()
            console.log(pluginImport)
            await this.loadPlugin(pluginInstance.default)
        }
    }

    async reload() {
        // Clear current in memory data
        this.plugins.clear()
        this.authProviders.clear()

        // Re-initialize plugins
        await this.init()
    }

    listAuthProviders() {
        return Array.from(this.authProviders.values())
    }

    load(id: string) {
        const plugin = this.plugins.get(id)
        if (!plugin) throw new Error(`Plugin ${id} not found`)

        return plugin as PluginInterface
    }

    private loadPluginImport(plugin: string) {
        const srcPath = path.join(this.pluginsDir, plugin, ".dist", `${plugin}.js`)

        // Write bundled plugin files to location for client to serve
        const clientOut = path.join(this.clientDir, `${plugin}.js`)
        copyFileSync(srcPath, clientOut)

        // Return dynamic import with relative path (absolute path cannot be used in dynamic imports)
        return () => importDyn(srcPath)
    }

    private async loadPlugin(plugin: PluginInterface) {
        const context = new InitPluginContext()

        console.log(`Initializing plugin ${plugin.id}...`)
        await plugin.initPlugin?.(context)

        // Add plugin as auth provider or plugin
        if (plugin.authProvider) this.registerAuthProvider(plugin.authProvider)
        else this.plugins.set(plugin.id, plugin)
    }

    private registerAuthProvider(authProvider: AuthProviderInterface) {
        const id = authProvider.getId()
        this.authProviders.set(id, authProvider)

        console.log("registered auth provider " + id)
        console.log("Component code")
        console.log(authProvider.getRegisterComponent().getComponent)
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