export async function register() {
    // ONLY run this if we are in the standard Node.js runtime
    if (process.env.NEXT_RUNTIME === "nodejs") {
        const {pluginManager} = await import("./lib/plugin-engine/plugin-manager")
        await pluginManager.init()
    }
}