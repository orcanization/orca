import {getUrlType, loadMetadata} from "./url-parser"
import {npmInstaller} from "./npm-installer"
import path from "node:path"
import {pluginManager} from "$lib/plugin/plugin-manager"
import {readFile} from "node:fs/promises"
import {gzipSync} from "node:zlib"
import {error, redirect} from "@sveltejs/kit"
import {resolveImports} from "./import-resolver"
import {getFlagValue} from "./package-metadata"
import {buildCdnUrl} from "./cdn-builder.ts"
import {svelteRuntimesManager} from "./svelte-runtimes.ts"
import {sveltePreprocess} from "svelte-preprocess"

const cache = new Map<string, string>()

export async function GET({url}) {
    const key = url.pathname + url.search
    if (cache.has(key)) {
        const cached = cache.get(key)!
        return new Response(new Uint8Array(gzipSync(cached)), {
            headers: {
                "Content-Type": "application/javascript",
                "Content-Encoding": "gzip",
            },
        })
    }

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
    console.log(`Svelte version for ${metadata.name}@${metadata.version}:`, svelteVersion)
    if (svelteVersion && fullPath.endsWith(".svelte")) {
        try {
            const runtime = await svelteRuntimesManager.getRuntime(svelteVersion)
            const preprocessed = await runtime.preprocess(content, sveltePreprocess({typescript: true}), {filename: fullPath})
            const compiled = runtime.compile(preprocessed.code, {
                name: "App",
                filename: fullPath,
                dev: false,
            })

            output = compiled.js.code
        } catch (err: any) {
            console.error("Svelte Compile Error Details:")
            console.error("Message:", err.message)
            console.error("Frame:", err.frame)
            console.error("Loc:", err.loc)
            throw err
        }
    }

    const final = await resolveImports(metadata, url, fullPath, output)
    if (!final) {
        error(500, "Failed to resolve imports")
    }
    cache.set(key, final)

    return new Response(new Uint8Array(gzipSync(final)), {
        headers: {
            "Content-Type": "application/javascript",
            "Content-Encoding": "gzip",
        },
    })
}