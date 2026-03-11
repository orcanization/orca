import {mkdir, writeFile} from "node:fs/promises"
import path from "path"
import {existsSync} from "node:fs"
import {execSync} from "node:child_process"
import {stat} from "fs/promises"
import {build} from "tsup"
import {compile} from "svelte/compiler"

class SvelteRuntimesManager {
    registryUrl = "https://registry.npmjs.org/svelte"
    folder = "svelte-runtimes"
    minMajorVersion = 3

    constructor() {
        console.log("Initializing Svelte Runtimes Manager...")
        this.init().then(_ => {
        })
    }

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

    /**
     * Installs all supported svelte versions as workspaces in the localcache folder.
     * Each workspace will have its own node_modules with the specific svelte version installed.
     *
     * So this function then installs all workspaces at onece isntead of doing it one by one to speed up the process, since NPM can install multiple packages in one go.
     */
    async init() {
        const registry = await fetch(this.registryUrl).then(res => res.json())
        const versions = Object.keys(registry.versions).filter(v => this.isVersionSupported(v))

        console.log("Svelte versions to cache:", versions.length)
        await Promise.all(versions.map(v => this.setupWorkspace(v)))

        // Setup root package.json with workspaces
        const rootPkg = {
            name: "svelte-cache-root",
            private: true,
            workspaces: versions.map(v => `./${v}`)
        }
        await writeFile(path.join(this.folder, "package.json"), JSON.stringify(rootPkg, null, 2))
        // Install all dependencies for the workspaces
        console.log("Installing dependencies via NPM (this may take a minute)...")
        execSync("npm install", {cwd: this.folder, stdio: "inherit"})

        const failed = new Set()
        for (const version of versions) {
            const versionDir = path.join(this.folder, version)
            try {
                await stat(path.join(versionDir, "index.mjs"))
            } catch {
                try {
                    await build({
                        entry: [path.join(versionDir, "index.js")],
                        format: "esm",
                        outDir: versionDir,
                        bundle: true,
                        treeshake: "smallest",
                        noExternal: ["svelte/compiler"],
                        silent: true
                    })
                } catch {
                    failed.add(version)
                }
            }
        }

        // Write the import statements for each version into an index file
        const mapEntries = versions
            .filter(v => !failed.has(v))
            .map(v => `  ["${v}", () => import('./${v}/index.mjs').then(r => ${v.startsWith("4") ? "r.default.compile" : "r.compile"})]`)
        await writeFile(path.join(this.folder, "index.js"), `export default new Map([\n${mapEntries.join(",\n")}\n]);`)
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

        await mkdir(versionFolder, {recursive: true})

        const pkgJson = {
            name: `svelte-${version}`,
            dependencies: {svelte: version},
            // Patch for specific older version dependency issues
            ...(version.startsWith("3.29") && {"css-tree": "1.0.0-alpha22"})
        }

        const isV4 = version.startsWith("4")
        const indexCode = isV4
            ? "const { compile } = require(\"svelte/compiler\");\nmodule.exports = { compile };"
            : "export { compile } from \"svelte/compiler\";"

        await writeFile(path.join(versionFolder, "package.json"), JSON.stringify(pkgJson, null, 2))
        await writeFile(path.join(versionFolder, "index.js"), indexCode)
    }

    getCompiler(version: string) {
        type CompileFunction = typeof compile
        type CompilerMap = Map<string, () => Promise<CompileFunction>>

        const filePath = path.join(this.folder, "index.js")
        const runtimes = require(filePath) as CompilerMap
        const compilerLoader = runtimes.get(version)?.()
        if (!compilerLoader) {
            throw new Error(`Svelte version ${version} is not supported.`)
        }
        return compilerLoader
    }

}

export const svelteRuntimesManager = new SvelteRuntimesManager()