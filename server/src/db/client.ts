import {drizzle, type PostgresJsDatabase} from "drizzle-orm/postgres-js"
import * as schema from "./schema.js"

let dbInstance: PostgresJsDatabase<typeof schema> | null = null

// DB connection is initialized once and reused for all backend requests.
export function getDb() {
    if (dbInstance) {
        return dbInstance
    }

    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set")

    dbInstance = drizzle(process.env.DATABASE_URL, {schema})
    return dbInstance
}

