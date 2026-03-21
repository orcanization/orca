import {execSync} from "child_process";
import path from "path";

const changedPath = process.argv[2];

// Extract plugin folder name: plugins/foo/...
const parts = changedPath.split(path.sep);
const pluginIndex = parts.indexOf("plugins");

// Ignore hidden folders
if (parts.some(part => part.startsWith("."))) {
    process.exit(0);
}

if (pluginIndex === -1 || parts.length <= pluginIndex + 1) {
    process.exit(0);
}

const pluginName = parts[pluginIndex + 1];
const pluginPath = path.join(process.cwd(), "plugins", pluginName);

console.log("🔍 File changed " + changedPath);
console.log(`🔧 Change detected in plugin: ${pluginName}`);
console.log(`📂 Plugin path: ${pluginPath}`);

// Run build in plugin
try {
    execSync("npm run build", {
        cwd: pluginPath,
        stdio: "inherit",
    });
} catch (err) {
    console.error(`❌ Build failed for ${pluginName}`);
    process.exit(1);
}

// copy plugins to correct folders
try {
    execSync("npm run init-plugins", {
        cwd: path.join(process.cwd()),
        stdio: "inherit",
    });
} catch (err) {
    console.error(`❌ Plugin init failed for`);
    process.exit(1);
}

// Run reload endpoint in main app
const reloadUrl = process.env.PLUGIN_RELOAD_URL ?? "http://localhost:3000/api/plugins/reload";

try {
    console.log(`♻️ Calling reload endpoint: ${reloadUrl}`);
    const response = await fetch(reloadUrl, {method: "POST"});

    if (!response.ok) {
        throw new Error(`Reload endpoint returned ${response.status} ${response.statusText}`);
    }

    console.log("✅ Reload endpoint called");
} catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`❌ Reload failed: ${message}`);
    process.exit(1);
}