import type {db} from "$lib/server/db"
import {PostgresJsDatabase} from "drizzle-orm/postgres-js"
import type {Sql} from "postgres"

export interface Plugin {
    name: string;
    version: string;

    setup(ctx: PluginContext): Promise<void>;

    // routes?: PluginRoute[];
    // hooks?: PluginHooks;
}

export interface PluginContext {
    db: typeof db;
    pluginDb: Sql<{}>
    // events: EventBus;
    registerPage: Function;
    registerMenu: Function;
}