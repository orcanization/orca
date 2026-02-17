import type {RequestEvent} from "@sveltejs/kit"
import type {AuthProvider} from "$lib/auth/auth-provider"

export let authProvider: AuthProvider
export const authProviders: Record<string, AuthProvider> = {}

export async function authorizeRequest(event: RequestEvent<Record<string, never>, "/" | null>) {
    const bearerToken = event.request.headers.get("Authorization")?.split(" ")[1]
    if (!bearerToken) throw Error("Unauthorized request")

    return await authProvider.verify(bearerToken)
}

export function registerAuthProvider(provider: AuthProvider) {

}