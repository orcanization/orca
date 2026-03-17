import {InitPluginContext, PluginContext} from "@/lib/plugin-engine/plugin-context"
import {AuthProviderInterface} from "@/lib/plugin-engine/auth-providers/auth-provider-interface"

export interface PluginInterface {
    id: string,
    component?: PluginComponent<any>,
    initPlugin?: (context: InitPluginContext) => Promise<void>,
    authProvider: AuthProviderInterface
}

export interface PluginComponent<T> {
    getComponent: string,
    getProps?: (context: PluginContext) => Promise<T>
}
