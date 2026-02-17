import type {db} from "$lib/server/db"
import {PostgresJsDatabase} from "drizzle-orm/postgres-js"

export interface Plugin {
    name: string;
    version: string;

    setup(ctx: PluginContext): Promise<void>;

    // routes?: PluginRoute[];
    // hooks?: PluginHooks;
}

export interface PluginContext {
    db: typeof db;
    pluginDb: PostgresJsDatabase
    // events: EventBus;
    registerPage: Function;
    registerMenu: Function;
}