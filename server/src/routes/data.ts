import type {FastifyPluginAsync} from "fastify"
import listUsers from "./users/listUsers.js"
import type {UserEntity} from "@orca/plugin-sdk"

const CURRENT_USER_ID = 1

declare module "fastify" {
    interface FastifyRequest {
        currentUser: UserEntity | null;
    }
}

export const dataRoutes: FastifyPluginAsync = async (app) => {
    // Simulated auth: attach a hardcoded current user to every request.
    app.addHook("onRequest", async (request) => {
        // request.currentUser = getUserById(CURRENT_USER_ID)
    })

    app.get("/api/users", listUsers)
}


