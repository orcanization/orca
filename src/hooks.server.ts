import type {Handle} from "@sveltejs/kit"
import {registerPlugin} from "$lib/plugin-engine/plugin-manager"
import {pluginAuthPlainPassword} from "$lib/plugin-engine/defaultPlugins/authProvider/usernamePassword"
import {authorizeRequest} from "$lib/auth/auth-manager"

await registerPlugin(pluginAuthPlainPassword)

export const handle: Handle = async ({event, resolve}) => {
    const user = await authorizeRequest(event)
    if (user != null) {
        event.locals.user = user
    }

    return resolve(event)
}