import type {RequestEvent} from "@sveltejs/kit"
import type {AuthProvider} from "$lib/auth/auth-provider"

export class AuthManager {
    authProviders: AuthProvider[] = []

    async authorizeRequest(event: RequestEvent) {
        const bearerToken = event.request.headers
            .get("Authorization")
            ?.split(" ")[1]

        if (!bearerToken) return null

        for (const provider of this.authProviders) {
            const user = await provider.verify(bearerToken)
            if (user) return user
        }

        return null
    }

    register(provider: AuthProvider) {
        this.authProviders.push(provider)
    }
}

export const authManager = new AuthManager()