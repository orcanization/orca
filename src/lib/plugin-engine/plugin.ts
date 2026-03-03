import type {db} from "$lib/server/db"
import type {Sql} from "postgres"
import type {AuthManager} from "$lib/auth/auth-manager"

export interface Plugin {
    name: string;
    version: string;

    setup(ctx: PluginContext): Promise<void>;

    // routes?: PluginRoute[];
    // hooks?: PluginHooks;
}

export interface PluginContext {
    authManager: AuthManager,
    db: typeof db;
    pluginDb: Sql<{}>
    // events: EventBus;
    registerPage: Function;
    registerMenu: Function;
}