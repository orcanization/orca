import {mkdir, writeFile} from "node:fs/promises";
import path from "node:path";
import {build} from "esbuild";
import packageInfo from "../package.json" with {type: "json"}
import {existsSync} from "node:fs";

const res = await build({
    entryPoints: ["plugin.ts"],
    bundle: true,
    format: "esm",
    platform: "browser",
    external: ["react", "react-dom", "@examplary/ui"],
    write: false,
});

const code = res.outputFiles[0].text;

if (!existsSync(".dist")) await mkdir(".dist", { recursive: true });
const out = path.join(".dist", `${packageInfo.name}.js`);
await writeFile(out, code);