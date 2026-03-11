import fs from "fs/promises"
import path from "path"
import { error } from "@sveltejs/kit"
import {compile} from "svelte/compiler"

export async function GET({ params }) {
    const pluginName = params.plugin
    const file = params.path

    const filePath = path.resolve("plugins", pluginName, file)

    try {
        const source = await fs.readFile(filePath, "utf-8")

        // const compiled = compile(source, {
        //     generate: "client",
        // });
        // // const code = rewriteSvelteImports(compiled.js.code)
        // console.log(code)
        // return new Response(code, {
        //     headers: {
        //         "Content-Type": "application/javascript"
        //     }
        // })
    } catch {
        throw error(404, "Plugin not found")
    }
}