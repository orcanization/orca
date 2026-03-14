import {db} from "@/lib/database/db"
import {userTable} from "@/lib/database/schema"
import {User} from "@/lib/database/types"

export class PluginContext {

    async getUsers(): Promise<User[]> {
        return db.select().from(userTable)
    }

}