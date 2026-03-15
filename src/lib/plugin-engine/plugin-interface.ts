import {InitPluginContext, PluginContext} from "@/lib/plugin-engine/plugin-context"
import React from "react"

export interface PluginInterface {
    id: string,
    component?: PluginComponent<any>,
    initPlugin?: (context: InitPluginContext) => Promise<void>
}

export interface PluginComponent<T> {
    component: React.FC<T>,
    getProps?: (context: PluginContext) => Promise<T>
}