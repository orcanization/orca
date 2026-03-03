import {authManager} from "$lib/auth/auth-manager"

export async function load({url}) {
    const authProviderSlug = url.searchParams.get("authProvider")

    let authProvider = authManager.authProviders.find(provider => provider.name === authProviderSlug)
    // If no authProvider is specified, but there's only one available, use that one
    if (!authProvider && authManager.authProviders.length == 1) {
        authProvider = authManager.authProviders[0]
    }

    let providerData = null
    if (authProvider) {
        providerData = {
            name: authProvider.name,
            registerScreenComponent: authProvider.registerScreenComponent,
        }
    }

    return {
        authProvider: providerData
    }
}