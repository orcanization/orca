import {PluginComponent} from "@/lib/plugin-engine/plugin-interface"

export interface AuthProviderInterface {

    getId(): string

    getRegisterComponent<T>(): PluginComponent<T>

}