import { serverPlugins } from "../../../plugins/plugin-manifest";

export function loadPluginOnServer(id: string) {
    const plugin = serverPlugins[id];
    if (!plugin) throw new Error(`Plugin ${id} not found`);

    return plugin;
}