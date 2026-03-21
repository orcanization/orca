import PluginComponent from "./PluginComponent"
import {PluginInterface} from "@/lib/plugin-engine/plugin-interface"

const plugin: PluginInterface = {
    id: "team-info",
    component: PluginComponent
}

export default plugin