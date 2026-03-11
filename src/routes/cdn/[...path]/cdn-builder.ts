import path from "node:path"
import type {PackageMetadata} from "./url-parser.ts"
import {pluginManager} from "$lib/plugin/plugin-manager"

/**
 * These flags are encoded into unique URLs to make cache keys deterministic.
 * Important: Order matters!
 */
const RESERVED_FLAGS = ["svelte", "metadata"] as const

export function buildCdnUrl(
    originalUrl: URL,
    metadata: PackageMetadata
) {
    const url = new URL(originalUrl) // Don't mutate original URL


    const pluginId = pluginManager.resolvePluginId(metadata.name, metadata.version)
    url.pathname = `/cdn/${metadata.registry}/${path.join(pluginId, metadata.extra)}`

    // Remove all flags that we put into the URL
    for (const flag of RESERVED_FLAGS) {
        url.searchParams.delete(flag)
    }
    for (let {key, value} of metadata.flags) {
        url.searchParams.set(key, value)
    }
    url.searchParams.set("cdnv", "1")

    return url
}