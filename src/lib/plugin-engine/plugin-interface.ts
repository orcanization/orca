import {PluginContext} from "@/lib/plugin-engine/plugin-context"
import React from "react"

export interface PluginInterface {
    id: string,
    component: PluginComponent<any>
}

export interface PluginComponent<T> {
    component: React.FC<T>,
    getProps?: (context: PluginContext) => Promise<T>
}