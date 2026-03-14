import "dotenv/config"
import {drizzle} from "drizzle-orm/node-postgres"
import {userTable} from "@/lib/database/schema"
import {eq} from "drizzle-orm"

export const db = drizzle(process.env.DATABASE_URL!)

async function createTestUser() {
    const users = await db.select().from(userTable).where(eq(userTable.username, "m5rian"))
    if (users.length == 0) {
        const user: typeof userTable.$inferInsert = {
            username: "m5rian",
            displayName: "marian"
        }
        await db.insert(userTable).values(user)
        console.log("New user created!")
    }
}

await createTestUser()