import {pluginManager} from "$lib/plugin/plugin-manager"
import {mkdir, readdir, writeFile} from "node:fs/promises"
import {promisify} from "node:util"
import {execFile} from "node:child_process"

const execFileAsync = promisify(execFile)


/**
 * Ensures a package@version is available under ./packages/<name>@<version>.
 * Uses npm install with production deps only.
 */
class NpmInstallerQueue {
    async add(package_name: string, version: string, _instant = false) {
        const folder = pluginManager.resolveFolder(package_name, version)

        try {
            await mkdir(folder, {recursive: true})
        } catch(e) {
            console.error(e)
        }

        const folder_contents = await readdir(folder)
        if (folder_contents.includes("package-lock.json")) {
            return
        }

        await writeFile(
            `${folder}/package.json`,
            JSON.stringify({dependencies: {[package_name]: version}}, null, 2),
            "utf8"
        )

        const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm"
        await execFileAsync(npmCmd, ["install", "--ignore-scripts", "--production"], {
            cwd: folder,
            // Enable shell specifically for Windows so it can process npm.cmd
            shell: process.platform === "win32"
        })
    }
}

export const npmInstaller = new NpmInstallerQueue()