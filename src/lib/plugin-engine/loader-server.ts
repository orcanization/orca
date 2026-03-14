import { serverPlugins } from "../../../plugins/plugin-manifest";
import {PluginInterface} from "@/lib/plugin-engine/plugin-interface"

export function loadPluginOnServer(id: string) {
    const plugin = serverPlugins[id];
    if (!plugin) throw new Error(`Plugin ${id} not found`);

    return plugin as PluginInterface;
}