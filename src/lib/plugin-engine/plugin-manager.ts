import {drizzle} from "drizzle-orm/postgres-js"
import postgres from "postgres"
import type {Plugin, PluginContext} from "./plugin"
import {db} from "$lib/server/db"
import {env} from "$env/dynamic/private"

export async function registerPlugin(plugin: Plugin) {
    if (!/^[a-zA-Z0-9_]+$/.test(plugin.name)) {
        throw new Error("Invalid plugin name")
    }

    console.log("CREATING DB FOR PLUGIN", plugin.name)
    const pluginDb = await createPluginDatabase(plugin.name)
    const ctx: PluginContext = {
        db,
        pluginDb: pluginDb,
        registerPage: () => {
        },
        registerMenu: () => {
        },
    }
    await plugin.setup(ctx)
}

async function createPluginDatabase(pluginName: string) {
    if (!env.DATABASE_URL) {
        throw new Error("DATABASE_URL is not set")
    }

    // Create plugin database at runtime
    const adminClient = postgres(env.DATABASE_URL)
    await adminClient.unsafe(`CREATE DATABASE "${pluginName}"`)

    const url = new URL(env.DATABASE_URL)

    // Use the same host/user/password but switch to the new DB
    url.pathname = `/${pluginName}`
    const pluginClient = postgres(url.toString())
    return drizzle({client: pluginClient})
}