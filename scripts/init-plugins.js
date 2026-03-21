// import {mkdir, readdir, writeFile} from "node:fs/promises";
// import path from "node:path";
// import {copyFileSync, existsSync} from "node:fs";
//
// const pluginsDir = "plugins";
// const plugins = await readdir(pluginsDir, {recursive: false});
//
// const clientDir = path.join("public", "plugins");
// const serverDir = path.join(".orca", "plugins");
//
// if (!existsSync(clientDir)) await mkdir(clientDir, {recursive: true});
// if (!existsSync(serverDir)) await mkdir(serverDir, {recursive: true});
//
// const manifest = {};
//
// for (let plugin of plugins) {
//     if (plugin === "plugin-manifest.ts") continue
//
//     const src = path.join(pluginsDir, plugin, ".dist", `${plugin}.js`);
//
//     // Write built plugin files to client location
//     const clientOut = path.join(clientDir, `${plugin}.js`);
//     copyFileSync(src, clientOut);
//
//     // Add to manifest (relative path to server build)
//     manifest[plugin] = `./${plugin}/.dist/${plugin}.js`;
// }
//
// // Write static manifest
// const manifestFile = path.join(pluginsDir, "plugin-manifest.ts");
// const manifestCode = `
// // THIS FILE IS AUTO-GENERATED
// // Do not edit manually
//
// ${Object.entries(manifest)
//     .map(([id, file]) => `import ${id.replace(/-/g, "_")} from "${file}";`)
//     .join("\n")}
//
// export const serverPlugins = {
// ${Object.keys(manifest)
//     .map((id) => `  "${id}": ${id.replace(/-/g, "_")},`)
//     .join("\n")}
// };
// `;
//
// await writeFile(manifestFile, manifestCode);
//
// console.log("✅ Plugins built and manifest generated!");