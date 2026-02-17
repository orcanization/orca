import type {User} from "$lib/server/db/types"

export interface AuthProvider {
    name: string; // z.B. 'email', 'google', 'keycloak'
    login(request: Request): Promise<{ user: User; token: string }>;
    logout(token: string): Promise<void>;
    verify(token: string): Promise<User | null>;
}
