import {type Literal, parse, type Program} from "acorn"
import {walk} from "zimmerframe"
import {type Node} from "estree-walker"
import MagicString from "magic-string"
import path from "path"
import {fetchPackageInfo, loadMetadata, type PackageMetadata, resolveDependencyPath} from "./url-parser.ts"
import {getFlagValue} from "./package-metadata.ts"
import {buildCdnUrl} from "./cdn-builder.ts"
import pacote from "pacote"
import {pluginManager} from "$lib/plugin/plugin-manager"
import {npmInstaller} from "./npm-installer.ts"
import type {PackageJson} from "type-fest"

const {manifest} = pacote

export async function resolveImports(
    metadata: PackageMetadata,
    url: URL,
    fullPath: string,
    output: string,
) {
    // Don't resolve type declaration files, as they are not used in runtime
    if (fullPath.endsWith("..d.ts")) return

    const ast = parse(output, {
        ecmaVersion: 2022,
        sourceType: "module",
        sourceFile: fullPath,
    })

    const importsExports = new Map<string, Set<[number, number]>>()
    extractImportsExports(ast, importsExports)

    const packageJson = await fetchPackageInfo(metadata.name, metadata.version)

    const ms = new MagicString(output)

    for (let [importPath, locs] of importsExports) {
        let finalPath = path.join("/npm/", importPath)

        // Relative import: resolve from current module URL, then canonicalize.
        if (importPath.startsWith(".")) {
            finalPath = await resolveRelativePath(metadata, importPath, url)
        }
        // Dependency import
        else {
            let dependencyMetadata = await resolveDependency(importPath, metadata, packageJson)
            const dependencyId = pluginManager.resolvePluginId(dependencyMetadata.name, dependencyMetadata.version)

            // const dependencyPackageJson = await fetchPackageInfo(dependencyMetadata.name, dependencyMetadata.version)
            // Package base url like /plugins/lodash@4.17.21/node_modules/lodash, subPath is the path inside the package like "chunk.js"
            // const packageUrlBase = path.join(pluginManager.PACKAGES_ROOT, dependencyId)

            // let subPath = await resolveDependencyPath(dependencyPackageJson, dependencyMetadata.extra, packageUrlBase)
            console.log("=============================")
            console.log(dependencyMetadata)
            console.log("=============================")
            // finalPath = path.join("/cdn/npm/", dependencyId, finalPath)

            // console.log("Resolved dependency " + importPath + " to metadata: ", dependencyMetadata, "and final path: " + finalPath)
            // console.log(new URL(finalPath, url.origin))

            await npmInstaller.add(dependencyMetadata.name, dependencyMetadata.version)


            // const newMetadata = await loadMetadata()
            // if (!newMetadata) throw new Error("Could not load metadata for import " + importPath)
            finalPath = buildCdnUrl(url, dependencyMetadata).pathname

            // Special treatment for special princesses
            finalPath = finalPath.replace("/svelte/internal", "/src/internal")
            console.log("canonical is " + buildCdnUrl(url, dependencyMetadata).toString())
        }

        for (const [start, end] of locs) {
            ms.overwrite(start, end, `'${finalPath}'`)
        }
    }

    output = ms.toString()

    return output
}

/**
 * Resolves a bare import to its metadata.
 *
 * Example imports it resolves:
 * - import { redirect } from "@sveltejs/kit"
 *
 * @param importStatement The import statement to resolve.
 * @param metadata The metadata of the current module, used to resolve flags that might affect the version of the dependency (e.g. svelte).
 * @param packageJson The package.json of the current module, used to resolve the version of the dependency.
 * @returns The metadata of the resolved dependency.
 */
async function resolveDependency(
    importStatement: string,
    metadata: PackageMetadata,
    packageJson: PackageJson
) {
    const [name] = /(?:@[^/]+\/)?[^/]+/.exec(importStatement) ?? []
    if (!name) throw new Error("Could not extract name from import path " + importStatement)

    let version =
        packageJson.dependencies?.[name] ??
        packageJson.devDependencies?.[name] ??
        packageJson.peerDependencies?.[name] ??
        "latest"

    const svelteValue = getFlagValue(metadata, "svelte")
    if (svelteValue && name === "svelte") {
        version = svelteValue
    }

    const {version: specificVersion} = await manifest(`${name}@${version}`)

    console.log("subpath before " + importStatement)
    const subPath = importStatement.replace(`/npm/${name}`, "").replace(/^\//, "")
    console.log("subpath after " + subPath)

    return {
        registry: metadata.registry,
        name,
        version: specificVersion,
        extra: subPath,
        flags: []
    } as PackageMetadata
}

function extractImportsExports(ast: Program, map: Map<string, Set<[number, number]>>) {
    walk(ast as Node, map, {
        _(node, {state: importsExports, next}) {
            type NodeType = (typeof node.type)
            const nodeTypes: NodeType[] = [
                "ImportExpression",
                "ImportDeclaration",
                "ExportNamedDeclaration",
                "ExportAllDeclaration",
                "ExportDefaultDeclaration",
            ]

            // Current node is not an import or export, skip
            if (!nodeTypes.includes(node.type)) return next(importsExports)

            if ("source" in node && node.source != null && "value" in node.source) {
                const typed_node_source = node.source as Literal
                if (!importsExports.has(typed_node_source.value + "")) {
                    importsExports.set(typed_node_source.value + "", new Set())
                }

                importsExports.get(typed_node_source.value + "")
                    ?.add([typed_node_source.start, typed_node_source.end])
            }

            next(importsExports)
        },
    })
}

async function resolveRelativePath(metadata: PackageMetadata, relativePath: string, baseUrl: URL) {
    const resolved = new URL(relativePath, baseUrl) // Resolve importPath relative to current URL

    // Preserve svelte flag for relative imports
    const svelteValue = getFlagValue(metadata, "svelte")
    if (svelteValue) {
        resolved.searchParams.set("svelte", svelteValue)
    }

    const newMetadata = await loadMetadata(resolved)
    if (!newMetadata) {
        console.error("Failed to load metadata for relative import. Resolved URL: " + resolved.toString())
        console.error("Original metadata: ", metadata)
        throw new Error("Could not load metadata for relative import " + relativePath)
    }
    return buildCdnUrl(baseUrl, newMetadata).pathname
}