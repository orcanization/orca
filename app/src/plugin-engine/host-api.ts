import {PERMISSION_READ_DATA, type PluginAPI, type UserEntity} from "@orca/plugin-sdk"

async function apiBridge<T>(permissions: readonly string[], route: string) {
    if (!permissions.includes(PERMISSION_READ_DATA)) {
        throw new Error(`Permission denied: "${PERMISSION_READ_DATA}" required for api.getData()`)
    }

    // SDK/host abstraction: plugins call only context.api; backend transport stays centralized here.
    const response = await fetch(route)
    if (!response.ok) {
        throw new Error(`Failed to fetch backend data (${response.status})`)
    }

    return (await response.json()) as T
}

/**
 * API scoped to one plugin instance. Permission checks happen here (SDK contract).
 * Extend: wrap new methods with the same pattern (check `permissions` then delegate).
 */
export function createHostApi(permissions: readonly string[]): PluginAPI {
    return {
        getUsers: async () => apiBridge<{ users: UserEntity[] }>(permissions, "/api/users")
    }
}
