import fs from "fs"
import path from "path"
import {pathToFileURL} from "node:url"

export type Plugin = {
    folderPath: string
    name: string
    version: string
    indexPath: string
}

class PluginManager {
    PACKAGES_ROOT = "./plugins"
    plugins: Plugin[] = []

    resolvePluginId(name: string, version: string) {
        return `${name}@${version}`
    }

    resolveFolder(name: string, version: string) {
        const pluginId = this.resolvePluginId(name, version)
        return path.join(this.PACKAGES_ROOT, pluginId)
    }

    async loadPluginDir() {
        const pluginDir = path.resolve("plugins")
        const pluginFolders = fs.readdirSync(pluginDir)

        for (let pluginFolder of pluginFolders) {
            const folder = path.join(pluginDir, pluginFolder)

            const indexTs = path.join(folder, "index.ts")
            const indexJs = path.join(folder, "index.js")

            let indexFile = null
            if (fs.existsSync(indexTs)) indexFile = await this.importFile(indexTs)
            else if (fs.existsSync(indexJs)) indexFile = await this.importFile(indexJs)
            else {
                console.warn(`Plugin ${pluginFolder} does not have an index.ts or index.js file.`)
                continue
            }

            delete indexFile.component
            console.log(indexFile)
            this.plugins.push(indexFile)
        }

        console.log(this.plugins)
    }

    private async importFile(filePath: string) {
        return (await import(/* @vite-ignore */ pathToFileURL(filePath).href)).default
    }

}

export const pluginManager = new PluginManager()