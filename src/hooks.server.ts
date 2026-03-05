import type { Handle } from '@sveltejs/kit';
import {pluginManager} from "$lib/plugin/plugin-manager"

pluginManager.loadPluginDir()

export const handle: Handle = async ({ event, resolve }) => {
    const response = await resolve(event);
    return response;
};