import {mkdir, readdir, readFile, writeFile} from "node:fs/promises"
import path from "path"
import {existsSync} from "node:fs"
import {execSync} from "node:child_process"
import {build} from "tsup"
import {compile, type preprocess} from "svelte/compiler"
// @ts-ignore
import svelteRuntimes from "/svelte-runtimes/index.js"
import {posix, win32} from "node:path"
import type {PackageJson} from "type-fest"

type SvelteRuntimes = Map<string, () => Promise<SvelteRuntime>>;
type SvelteRuntime = { compile: typeof compile, preprocess: typeof preprocess }

const runtimes = svelteRuntimes as SvelteRuntimes

class SvelteRuntimesManager {
    registryUrl = "https://registry.npmjs.org/svelte"
    folder = path.join(process.cwd(), "svelte-runtimes")
    minMajorVersion = 4

    /**
     * Compares a semver string against a target version.
     * Returns > 0 if version is newer, 0 if equal, < 0 if older.
     */
    isVersionSupported(version: string): boolean {
        const match = version.match(/^(\d+)\.(\d+)\.(\d+)/)
        if (!match || /(alpha|beta)/.test(version)) return false

        const [_, major, _minor, _patch] = match.map(Number)
        return major >= this.minMajorVersion
    }

    async getRootPackageJson() {
        const packageJsonPath = path.join(this.folder, "package.json")

        if (existsSync(packageJsonPath)) {
            const content = await readFile(packageJsonPath, "utf8")
            return JSON.parse(content) as PackageJson
        }

        const packageJson: PackageJson = {
            name: "svelte-cache-root",
            private: true,
            workspaces: []
        }

        if (!existsSync(this.folder)) await mkdir(this.folder)
        await writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2))

        return packageJson
    }


    async reloadCompilerMap() {
        const filePath = path.join(this.folder, "index.js")

        // Update file on disk
        const versions = (await readdir(this.folder)).filter(f => existsSync(path.join(this.folder, f, "out.js")))
        const mapEntries = versions
            .map(v => `  ["${v}", () => import('./${v}/out.js').then(r => ${v.startsWith("4") ? "r.default" : "r"})]`)
        await writeFile(filePath, `export default new Map([\n${mapEntries.join(",\n")}\n]);`)

        // Update in-memory map
        for (const version of versions) {
            runtimes.set(version, async () => {
                const modulePath = path.resolve(this.folder, version, "out.js")
                const r = await import(`file://${modulePath}`)
                return version.startsWith("4") ? r.default : r
            })
        }
    }

    async isValidVersion(version: string) {
        const registry = await fetch(this.registryUrl).then(res => res.json())
        const versions = Object.keys(registry.versions).filter(v => this.isVersionSupported(v))
        return versions.includes(version)
    }

    /**
     * Installs the svelte version for the specified version and exports it compiler function.
     *
     * All svelte versions are maintained in a npm workspace for optimized caching and deduplication of dependencies.
     * A map with all supported versions and their compiler functions is exported from an index file for easy dynamic importing.
     *
     * @param version The Svelte version to install the compiler for.
     * @throws Error if the version is not supported or if installation/building fails.
     */
    async installCompiler(version: string) {
        const versionDir = path.join(this.folder, version)
        if (!await this.isValidVersion(version)) throw new Error(`Svelte version ${version} is not supported`)

        const rootPackageJson = await this.getRootPackageJson()
        const workspaces = rootPackageJson.workspaces as string[]
        if (workspaces.includes(`./${version}`)) return

        // Add the new version workspace to the root package.json
        workspaces.push(`./${version}`)
        await writeFile(path.join(this.folder, "package.json"), JSON.stringify(rootPackageJson, null, 2))

        // Set up the workspace for the new version (install svelte and create index file)
        await this.setupWorkspace(version)

        // Install all dependencies for the workspaces
        console.log("Installing dependencies via NPM (this may take a minute)...")
        execSync("npm install", {cwd: this.folder, stdio: "inherit"})

        try {
            // For some reason tsup has problems with the path on windows, this fixes it
            const normalizePath = (filename: string) => filename.split(win32.sep).join(posix.sep)

            await build({
                entry: {
                    "out": normalizePath(path.join(versionDir, "index.js"))
                },
                format: "esm",
                outDir: normalizePath(versionDir),
                bundle: true,
                treeshake: "smallest",
                noExternal: ["svelte/compiler"],
                silent: true,
            })

        } catch (e) {
            throw new Error(`Failed to build compiler for Svelte ${version}:`, {cause: e})
        }

        // Write the import statements for each version into an index file
        await this.reloadCompilerMap()
    }

    /**
     * Sets up a workspace for a specific Svelte version by installing it as a dependency and creating an
     * index file that exports the compile function.
     *
     * @param version The Svelte version to set up the workspace for.
     */
    async setupWorkspace(version: string) {
        const versionFolder = path.join(this.folder, version)
        if (existsSync(versionFolder)) return

        console.log(`Setting up workspace for Svelte ${version}... Creating folder ${versionFolder}`)
        await mkdir(versionFolder, {recursive: true})

        const pkgJson = {
            name: `svelte-${version}`,
            dependencies: {svelte: version},
        }

        const isV4 = version.startsWith("4")
        const indexCode = isV4
            ? "const { compile, preprocess } = require(\"svelte/compiler\");\nmodule.exports = { compile, preprocess };"
            : "export { compile, preprocess } from \"svelte/compiler\";"

        await writeFile(path.join(versionFolder, "package.json"), JSON.stringify(pkgJson, null, 2))
        await writeFile(path.join(versionFolder, "index.js"), indexCode)
    }

    async getRuntime(version: string): Promise<SvelteRuntime> {
        // Attempt to get the compiler
        let loader = await runtimes.get(version)?.()
        console.log(`Loader for version ${version}:`, loader)
        if (loader) return loader

        // If not found, install and try exactly one more time
        await this.installCompiler(version)

        loader = await runtimes.get(version)?.()
        if (loader) return loader

        throw new Error(`Failed to load compiler version: ${version}`)
    }

}

export const svelteRuntimesManager = new SvelteRuntimesManager()