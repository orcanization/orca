import postgres from "postgres"
import type {Plugin, PluginContext} from "./plugin"
import {db} from "$lib/server/db"
import {env} from "$env/dynamic/private"

/**
 * Register and initialize a plugin.
 *
 * @param plugin The plugin to register, which must have a unique name and a setup function.
 */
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

/**
 * Returns a database for the plugin during runtime.
 * If the database doesn't exist, it will be created.
 *
 * @param pluginName The name of the plugin, which will also be the name of the database.
 * @returns A Postgres client connected to the plugin's database.
 */
async function createPluginDatabase(pluginName: string) {
    if (!env.DATABASE_URL) {
        throw new Error("DATABASE_URL is not set")
    }

    const adminClient = postgres(env.DATABASE_URL)

    // Check if database exists
    const result = await adminClient.unsafe<{ datname: string }[]>(
        `SELECT datname
         FROM pg_database
         WHERE datname = $1`,
        [pluginName]
    )
    // Database doesn't exist, create it
    if (result.length === 0) {
        await adminClient.unsafe(`CREATE DATABASE "${pluginName}"`)
    }

    // Connect to the plugin database
    const url = new URL(env.DATABASE_URL)
    url.pathname = `/${pluginName}`

    return postgres(url.toString())
}