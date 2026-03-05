import fs from "fs/promises"
import path from "path"
import { error } from "@sveltejs/kit"

export async function GET({ params }) {
    const pluginName = params.plugin

    const filePath = path.resolve("plugins", pluginName, "index.js")

    try {
        const file = await fs.readFile(filePath)
        return new Response(file, {
            headers: {
                "Content-Type": "application/javascript"
            }
        })
    } catch {
        throw error(404, "Plugin not found")
    }
}