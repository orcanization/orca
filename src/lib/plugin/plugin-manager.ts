import fs from "fs"
import path from "path"

export type Plugin = {
    folderPath: string
    name: string
    version: string
    indexPath: string
}

class PluginManager {

    plugins: Plugin[] = []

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
        return (await import(/* @vite-ignore */ filePath)).default
    }

}

export const pluginManager = new PluginManager()