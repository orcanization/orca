import IndexComponent from "./IndexComponent"
import {PluginInterface} from "@/lib/plugin-engine/plugin-interface"

const plugin: PluginInterface = {
    id: "hello",
    component: {
        getComponent: IndexComponent
    }
}

export default plugin