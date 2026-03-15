import {pluginManager} from "@/lib/plugin-engine/plugin-manager"

export async function register() {
    await pluginManager.init()
}