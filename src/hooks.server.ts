import type {Handle} from "@sveltejs/kit"
import {registerPlugin} from "$lib/plugin-engine/plugin-manager"
import {pluginAuthPlainPassword} from "$lib/plugin-engine/defaultPlugins/authProvider/usernamePassword"
import {authManager} from "$lib/auth/auth-manager.js"

// await registerPlugin(pluginAuthPlainPassword)

export const handle: Handle = async ({event, resolve}) => {
    const user = await authManager.authorizeRequest(event)
    if (user != null) {
        event.locals.user = user
    }

    return resolve(event)
}