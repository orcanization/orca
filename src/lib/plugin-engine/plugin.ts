export interface Plugin {
    name: string;
    version: string;

    setup(ctx: PluginContext): Promise<void>;

    routes?: PluginRoute[];
    hooks?: PluginHooks;
}

export interface PluginContext {
    db: Database;
    events: EventBus;
    registerPage: Function;
    registerMenu: Function;
}