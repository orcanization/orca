import { stat, mkdir, readFile, writeFile } from 'fs/promises';
import { exec as _exec } from 'child_process';
import { promisify } from 'util';
import { build } from 'tsup';

const exec = promisify(_exec);

const data = await fetch('https://registry.npmjs.org/svelte').then((r) => r.json());

function compare_to_version(version, major, minor, patch) {
	const v = version.match(/^(\d+)\.(\d+)\.(\d+)/);
	return +v[1] - major || +v[2] - minor || +v[3] - patch;
}

const variablify = (str) => str.replaceAll('.', '_').replaceAll('-', '_');

// We're not gonna bother with any versions below v3 for now
const versions = Object.keys(data.versions)
	.filter((v) => compare_to_version(v, 3, 0, 0) >= 0)
	.filter((v) => !/(alpha|beta)/.test(v));

const package_files = {
	'package.json': JSON.stringify({ name: 'anything', workspaces: ['svelte/*'] }),
};

const root = 'src/scripts/localcache';
const folder = `${root}/svelte`;

try {
	for (const v of versions) {
		const dir = `${folder}/${v}`;
		await mkdir(dir, { recursive: true });

		const pkg = `{ "name": "svelte-${v}", "dependencies": { "svelte": "${v}" ${
			v.startsWith('3.29') ? ', "css-tree": "1.0.0-alpha22"' : ''
		} } }`;

		await writeFile(`${dir}/package.json`, pkg);

		const index =
			v.startsWith('4')
				? `const { compile } = require("svelte/compiler");\n\nmodule.exports = { compile };`
				: `export { compile } from "svelte/compiler";`;

		await writeFile(`${dir}/index.js`, index);
	}
} catch {}

await writeFile(`${root}/package.json`, package_files['package.json']);

// npm install instead of bun install
await exec(`cd ${root} && npm install`);

const CACHE = true;

const failed = new Set();
const sizes = new Map();

for (const version of versions.sort()) {
	let should_build = true;

	if (CACHE) {
		try {
			await stat(`${folder}/${version}/index.mjs`);
			should_build = false;
		} catch {}
	}

	if (should_build) {
		try {
			await build({
				entry: [`${folder}/${version}/index.js`],
				format: 'esm',
				outDir: `${folder}/${version}`,
				treeshake: 'smallest',
				pure: ['compile'],
				bundle: true,
				noExternal: ['svelte/compiler'],
			});
		} catch {
			failed.add(version);
		}
	}

	try {
		const content = await readFile(`${folder}/${version}/index.mjs`, 'utf-8');
		sizes.set(version, Math.floor((content.length / 1024) * 100) / 100);
	} catch {}
}

console.log(sizes);
console.log('Failed to build:', failed);

const content =
	'export default new Map([\n' +
	versions
		.map(
			(v) =>
				`  ["${v}", () => import('./${v}/index.mjs').then(r => ${
					v.startsWith('4') ? 'r.default.compile' : 'r.compile'
				})]`
		)
		.join(',\n') +
	'\n]);';

await writeFile(`${folder}/index.js`, content);

await writeFile(
	`${folder}/index.d.ts`,
	`declare const x: Map<string, () => Promise<(typeof import('svelte/compiler'))['compile']>>;
export default x;
`
);