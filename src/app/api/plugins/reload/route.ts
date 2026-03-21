import {pluginManager} from "@/lib/plugin-engine/plugin-manager"

export const runtime = "nodejs"

export async function POST() {
    try {
        await pluginManager.reload()
        return new Response(null, {status: 200, statusText: "OK"})
    } catch (error) {
        console.error("Failed to reload plugins", error)
        return new Response(null, {status: 500})
    }
}

