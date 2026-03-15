import {PluginInterface} from "@/lib/plugin-engine/plugin-interface"

export async function loadPluginOnClient(id: string) {
    const mod = await import(`/plugins/${id}.js`) // Import from /public folder
    const plugin = mod.default
    return plugin as PluginInterface
}