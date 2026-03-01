import type {User} from "$lib/server/db/types"
import type {Component} from "svelte"

export interface AuthProvider {
    name: string; // z.B. 'email', 'google', 'keycloak'
    loginButtonComponent: Component
    loginScreenComponent: Component
    registerScreenComponent: Component
    login(request: Request): Promise<{ user: User; token: string }>;
    logout(token: string): Promise<void>;
    verify(token: string): Promise<User | null>;
}
