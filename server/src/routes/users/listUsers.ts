import {FastifyReply, FastifyRequest} from "fastify"
import {getUsers} from "../../db/queries/users.js"
import type {UserEntity} from "@orca/plugin-sdk"

export default async (request: FastifyRequest, reply: FastifyReply) => {
    try {
        const users = await getUsers()

        return {
            users: users.map((user) => {
                return {
                    id: user.id,
                    username: user.username,
                    displayName: user.displayName
                }
            })
        } satisfies {users: UserEntity[]}
    } catch (error) {
        reply.code(500)
        return {error: "Failed to load data from database"}
    }
}