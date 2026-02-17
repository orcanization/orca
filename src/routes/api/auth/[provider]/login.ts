import {authProviders} from "$lib/plugin-engine/auth-manager"

export const POST = async ({params, request, cookies}) => {
    const providerName = params.provider // 'email', 'google', 'keycloak', ...
    const credentials = await request.json()

    const provider = authProviders[providerName]
    if (!provider) return new Response("Provider not found", {status: 404})

    const {user, token} = await provider.login(credentials)

    cookies.set("session_token", token, {httpOnly: true, path: "/"})

    return new Response(JSON.stringify({user}))
}