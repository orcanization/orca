import type {LayoutServerLoad} from "./$types"
import {pluginManager} from "$lib/plugin/plugin-manager"

export const load: LayoutServerLoad = async () => {
    return {
        plugins: pluginManager.plugins
    }
}