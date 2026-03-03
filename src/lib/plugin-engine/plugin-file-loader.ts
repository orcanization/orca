const svelteComponents = import.meta.glob(["/plugins/**/*.svelte",])

export async function loadSvelteComponent(plugin: string, path: string) {
    const fullPath = `/plugins/${plugin}/${path}`
    const loader = svelteComponents[fullPath]

    if (!loader) {
        throw new Error(`Unknown component path: ${path}`)
    }

    const mod = await loader()
    return mod.default
}
