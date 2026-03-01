import { authManager} from "$lib/auth/auth-manager.js"
import type {Plugin, PluginContext} from "$lib/plugin-engine/plugin"
import {eq, sql} from "drizzle-orm"
import {compare} from "bcrypt"
import {sessionTable, tableUser} from "$lib/server/db/schema"
import {randomBytes} from "crypto"
import PlainPasswordLoginButton from "$lib/plugin-engine/defaultPlugins/authProvider/PlainPasswordLoginButton.svelte"
import LoginScreen from "$lib/plugin-engine/defaultPlugins/authProvider/LoginScreen.svelte"
import RegisterScreen from "$lib/plugin-engine/defaultPlugins/authProvider/RegisterScreen.svelte"

const tableName = "auth_password"

const SESSION_DURATION = 1000 * 60 * 60 // Session expiration in ms (example: 1 hour)

/**
 * A simple authentication provider that uses username and password.
 */
export const pluginAuthPlainPassword = {
    name: "auth_plain_password",
    version: "0.0.1",
    setup,
} satisfies Plugin

async function setup(ctx: PluginContext) {
    console.log("INITIALISING PLUGIN auth-plain-password")
    await initDatabase(ctx)

    authManager.register({
        name: "plain-password",
        loginButtonComponent: PlainPasswordLoginButton,
        loginScreenComponent: LoginScreen,
        registerScreenComponent: RegisterScreen,
        login: async (request) => {
            const {username, password} = await request.json()

            const idents = await ctx.pluginDb.execute(sql`
				SELECT *
				FROM ${sql.identifier(tableName)}
				WHERE username = ${username}
            `)

            if (idents.length === 0) throw new Error("Ident with username not found")
            const ident = idents[0]

            const valid = compare(password, ident.password_hash as string)
            if (!valid) throw new Error("Invalid password")

            const userId = ident.user_id as number
            const users = await ctx.db.select().from(tableUser).where(eq(tableUser.id, userId))
            if (users.length === 0) throw new Error("User not found in main DB")
            const user = users[0]

            // generate secure random token (512 characters)
            const token = randomBytes(256).toString("hex") // 256 bytes → 512 hex chars
            const expiresAt = new Date(Date.now() + SESSION_DURATION)

            ctx.db.insert(sessionTable).values({userId, token, expiresAt})

            return {user, token}
        },
        logout: async (token: string) => {
            await ctx.db.delete(sessionTable).where(eq(sessionTable.token, token))
        },
        verify: async (token: string) => {
            const sessions = await ctx.db.select().from(sessionTable).where(eq(sessionTable.token, token))
            if (sessions.length === 0) return null

            const session = sessions[0]
            const userId = session.userId
            if (userId === null) throw new Error("Session has no associated user")

            const users = await ctx.db.select().from(tableUser).where(eq(tableUser.id, userId))
            if (users.length === 0) return null

            return users[0] ?? null
        },
    })
}

async function initDatabase(ctx: PluginContext) {
    await ctx.pluginDb.unsafe(`
        CREATE TABLE IF NOT EXISTS "${tableName}" (
            id            SERIAL PRIMARY KEY,
            user_id       INTEGER NOT NULL,
            username      TEXT    NOT NULL UNIQUE,
            password_hash TEXT    NOT NULL
        );
    `)
}