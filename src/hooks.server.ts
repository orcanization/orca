import type {Handle} from "@sveltejs/kit"
import {pluginManager} from "$lib/plugin-engine/plugin-manager"
import {authManager} from "$lib/auth/auth-manager.js"

pluginManager.loadPluginsFolder()

export const handle: Handle = async ({event, resolve}) => {
    const user = await authManager.authorizeRequest(event)
    if (user != null) {
        event.locals.user = user
    }

    return resolve(event)
}