import pactoe from "pacote"
import path from "node:path"
import type {PackageJson} from "type-fest"
import {legacy} from "resolve.exports"
import {pluginManager} from "$lib/plugin/plugin-manager"
import {mkdir} from "node:fs/promises"
import {stat} from "fs/promises"

const {manifest} = pactoe

/**
 * Parse user-provided (unprocessed) CDN path strings and capture components for later resolution.
 *
 * These file imports can avoid a specific version
 */
export const URL_REGEX =
    /^\/cdn\/((?<registry>npm|github)\/)?(?<name>(?:@[\w-]+\/)?[\w.-]+)(?:@(?<version>[\w.-]+))?(\/?(?<extra>[\w.\/-]+)?)(?:\?(?<query>[^#]*))?$/

/**
 * Parse already-processed CDN paths to extract metadata and flags.
 *
 * Difference from URL_REGEX: Canonical URLs contain cdn version to indicate a cdn format and they always include a resolved version
 */
const PROCESSED_URL_REGEX =
    /^\/cdn\/(?<registry>npm|github)\/(?<name>(?:@[\w-]+\/)?[\w.-]+)@(?<version>\d+\.\d+\.\d+(?:-[\w.-]+)?)\/(?<extra>[\w.\/-]+)\?(.+=.+&)*cdnv=\d+(&.+=.+)*$/

/**
 * The metadata extracted from the URL, used for plugin resolution and file loading.
 */
export type PackageMetadata = {
    registry: string,
    name: string,
    version: string,
    /**
     * The "extra" path after the package name and version, used for resolving subpaths within the package.
     *
     * For example, in the URL npm/lodash@4.17.21/fp/map, the extra would be "fp/map". If no extra path is provided,
     * this will default to "." to indicate the root of the package.
     *
     * TODO: Think about renaming this to "subpath" or something more descriptive, since "extra" is a bit vague.
     */
    extra: string,
    flags: Flag[]
}

type RegexMatch = RegExpMatchArray & {
    groups: {
        registry?: string
        name?: string
        version?: string
        extra?: string
    }
}

function hasGroups(match: RegExpMatchArray | null): match is RegexMatch {
    return match !== null && typeof match.groups === "object"
}

export function getUrlType(url: URL) {
    const pathWithSearch = url.pathname + url.search
    if (pathWithSearch.match(PROCESSED_URL_REGEX)) return "canonical"
    if (pathWithSearch.match(URL_REGEX)) return "unprocessed"
    return null
}

/**
 * Loads the plugins metadata from a URL.
 *
 * If the URL is not in the canonical format, this function will throw a redirect to the canonical URL.
 * It does this by first extracting the relevant metadata from the URL, then resolving the plugin path using the
 * npm registry and our plugin resolution logic, and finally building the canonical URL with flags encoded in the
 * pathname before throwing a redirect.
 *
 * If the URL is already in the canonical format, it will return the extracted metadata for further processing.
 *
 * @param url The full URL of the request.
 * @throws {Redirect} If the URL is not in the canonical format, a redirect to the canonical URL will be thrown.
 * @returns {Promise<PackageMetadata|null>} The extracted package metadata if the URL is in the canonical format, or null if the URL couldn't be parsed.
 */
export async function loadMetadata(url: URL): Promise<PackageMetadata | null> {
    const pathWithSearch = url.pathname + url.search

    // URL follows CDN pathname schema
    const processedUrlMatch = pathWithSearch.match(PROCESSED_URL_REGEX)
    if (hasGroups(processedUrlMatch)) {
        return await extractMetadata(url, processedUrlMatch)
    }
    // URL follows user-style pathname schema
    const userUrlMatch = pathWithSearch.match(URL_REGEX)
    if (hasGroups(userUrlMatch)) {
        const metadata = await extractMetadata(url, userUrlMatch)
        if (!metadata) return null

        // Evaluate inaccurate versions (e.g. "latest") to proper version
        const {version: specificVersion} = await manifest(`${metadata.name}@${metadata.version}`)
        metadata.version = specificVersion

        // For user-provided URLs, we need to resolve the plugin path and then redirect to the canonical URL with flags encoded in the pathname. For already-processed canonical URLs, we can skip straight to file loading.
        const packageJson = await fetchPackageInfo(metadata.name, metadata.version)
        const folder = pluginManager.resolveFolder(packageJson.name!, packageJson.version!)
        await mkdir(folder, {recursive: true})
        metadata.extra = String(await resolveDependencyPath(packageJson, metadata.extra, path.join(folder, "node_modules", metadata.name)))

        return metadata
    }
    // URL didn't match any of the parsable schemas
    console.log("No matching url schema")
    console.log("url.pathname:", pathWithSearch)
    return null
}

async function extractMetadata(url: URL, match: RegexMatch) {
    const {registry, name, version, extra} = match.groups
    if (!registry || !name) return null

    return {
        registry,
        name,
        version: version ?? "latest",
        extra: extra ?? ".",
        flags: await extractFlags(url)
    } as PackageMetadata
}

type Flag = {
    key: string,
    value: string
}

async function extractFlags(url: URL): Promise<Flag[]> {
    const flags: Flag[] = []

    const svelteFlag = url.searchParams.get("svelte") // Explicit svelte flag such as /foo?svelte=next
    const isSvelteFile = url.pathname.endsWith(".svelte") // Importing a svelte file like /foo.svelte
    if (svelteFlag || isSvelteFile) {
        // Fetch version from npm registry
        const {version} = await manifest(`svelte@${svelteFlag || "5"}`)
        flags.push({
            key: "svelte",
            value: version
        })
    }

    const metadata = url.searchParams.get("metadata")
    if (metadata) {
        if (!/(false|0|null)/.test(metadata)) {
            flags.push({
                key: "metadata",
                value: "1"
            })
        }
    }

    return flags
}

export async function fetchPackageInfo(name: string, version?: string) {
    let url = `https://registry.npmjs.org/${name}`
    if (version) url += `/${version}`

    const res = await fetch(url)
    return (await res.json()) as PackageJson
}

export async function resolveDependencyPath(pkg: PackageJson, subpath: string, packageUrlBase: string) {
    // Match legacy Rollup logic: pkg.svelte takes priority over pkg.exports
    if (typeof pkg.svelte === "string" && subpath === ".") {
        return pkg.svelte
    }

    // modern
    if (pkg.exports) {
        try {
            const [resolved] =
            exports(pkg, subpath, {
                browser: true,
                conditions: ["svelte", "production"],
            }) || []

            return resolved
        } catch (e) {
            // throw `no matched export path was found in "${pkg_name}/package.json"`;
        }
    }

    // legacy
    if (subpath === ".") {
        let resolved_id = legacy(pkg, {fields: ["browser", "module", "main"],})

        if (typeof resolved_id === "object" && !Array.isArray(resolved_id)) {
            const subpath = resolved_id["."]
            if (subpath === false) return "data:text/javascript,export {}"

            resolved_id =
                subpath ??
                legacy(pkg, {fields: ["module", "main"],})
        }

        return resolved_id
    }

    // last ditch — try to match index.js/index.mjs
    for (const index_file of ["", ".mjs", ".js", "/index.mjs", "/index.js"]) {
        const joined = path.join(packageUrlBase, subpath) + index_file
        try {
            const indexUrl = joined
            const info = await stat(indexUrl)
            if (info.isDirectory()) throw new Error("Is a directory")

            return "." + indexUrl.replace(packageUrlBase, "")
        } catch {
        }
    }

    if (typeof pkg.browser === "object") {
        // this will either return `pkg.browser[subpath]` or `subpath`
        return legacy(pkg, {browser: subpath})
    }

    return subpath
}