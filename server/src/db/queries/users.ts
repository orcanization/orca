import {getDb} from "../client.js"
import {tableUsers} from "../schema.js"
import {User} from "../types.js"

export async function getUsers(): Promise<User[]> {
    return (await getDb().select().from(tableUsers))
}