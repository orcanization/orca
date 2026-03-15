import {PluginComponent} from "@/lib/plugin-engine/plugin-interface"

export interface AuthProviderInterface {

    getId(): string

    getRegisterComponent(): PluginComponent<any>

}