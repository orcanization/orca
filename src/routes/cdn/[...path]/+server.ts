import {getUrlType, loadMetadata, URL_REGEX} from "./url-parser"
import {npmInstaller} from "./npm-installer"
import path from "node:path"
import {pluginManager} from "$lib/plugin/plugin-manager"
import {readFile} from "node:fs/promises"
import {gzipSync} from "node:zlib"
import {error, redirect} from "@sveltejs/kit"
import {resolveImports} from "./import-resolver"
import {getFlagValue, includesFlag} from "./package-metadata"
import {compile} from "svelte/compiler"
import {buildCdnUrl} from "./cdn-builder.ts"
import {svelteRuntimesManager} from "./svelte-runtimes.ts"

export async function GET({url}) {
    const urlType = getUrlType(url)

    const metadata = await loadMetadata(url)
    if (!metadata) throw error(404, "Plugin not found")

    // If the URL is not in the canonical format, redirect to it
    if (urlType === "unprocessed") redirect(307, buildCdnUrl(url, metadata))

    await npmInstaller.add(metadata.name, metadata.version, true)

    const folder = pluginManager.resolveFolder(metadata.name, metadata.version)
    const fullPath = path.join(folder, "node_modules", metadata.name, metadata.extra)
    const content = await readFile(fullPath, "utf8")

    let output = content

    // If file is a svelte file, find the right svelte compiler version and compile it before resolving imports, since the imports in the compiled code are different than in the source code and need to be resolved differently
    const svelteVersion = getFlagValue(metadata, "svelte")
    if (svelteVersion && fullPath.endsWith(".svelte")) {
        const compileFunction = await svelteRuntimesManager.getCompiler(svelteVersion)
        const { js } = compileFunction(content, {
            name: 'App',
            filename: fullPath,
            dev: false,
        });
       output = js.code
    }

    const final = await resolveImports(metadata, url, fullPath, output)
    if (!final) {
        error(500, "Failed to resolve imports")
    }

    return new Response(new Uint8Array(gzipSync(final)), {
        headers: {
            "Content-Type": "application/javascript",
            "Content-Encoding": "gzip",
        },
    })
}