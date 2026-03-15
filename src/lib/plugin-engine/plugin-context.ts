import {db} from "@/lib/database/db"
import {userTable} from "@/lib/database/schema"
import {User} from "@/lib/database/types"
import {AuthProviderInterface} from "@/lib/plugin-engine/auth-providers/auth-provider-interface"
import {pluginManager} from "@/lib/plugin-engine/plugin-manager"

export class PluginContext {

    async getUsers(): Promise<User[]> {
        return db.select().from(userTable)
    }

}

export class InitPluginContext extends PluginContext {

    registerAuthProvider(authProvider: AuthProviderInterface) {
        pluginManager.registerAuthProvider(authProvider)
    }

}