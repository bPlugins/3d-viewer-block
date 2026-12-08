/**
 * Assemble the folder that host plugins (3D Viewer, 3D Viewer Premium) ship.
 *
 *   node bin/embed.mjs            -> writes embed/3d-viewer-block/
 *   node bin/embed.mjs <target>   -> also copies that folder over <target>
 *   node bin/embed.mjs <target> --host-domain=3d-viewer
 *       -> copies build/ only, with the block's text domain and Help panel slug (the "Rate Plugin"
 *          link) rewritten to the host's, so every string in the host plugin uses the host's slug (wp.org). The host registers build/
 *          itself and its own translations cover the strings, so languages/ and embed.php stay out.
 *
 * The target form overwrites files in another plugin. Only run it on request.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'embed', '3d-viewer-block');

const required = ['build/block.json', 'build/index.js', 'build/render.php', 'embed-src/embed.php', 'embed-src/index.php'];
for (const file of required) {
	if (!existsSync(join(root, file))) {
		console.error(`Missing ${file}. Run "npm run build" first.`);
		process.exit(1);
	}
}
// gulp clean empties languages/; the hosts ship the translations, so refuse to assemble without them.
if (!existsSync(join(root, 'languages', '3d-viewer-block.pot'))) {
	console.error('Missing languages/3d-viewer-block.pot. Run "npm run i18n" first.');
	process.exit(1);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

cpSync(join(root, 'build'), join(out, 'build'), { recursive: true });
cpSync(join(root, 'languages'), join(out, 'languages'), { recursive: true });
cpSync(join(root, 'embed-src', 'embed.php'), join(out, 'embed.php'));
cpSync(join(root, 'embed-src', 'index.php'), join(out, 'index.php'));

const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
writeFileSync(join(out, 'VERSION'), `${version}\n`);

console.log(`Assembled embed/3d-viewer-block (v${version}).`);

const args = process.argv.slice(2);
const target = args.find((arg) => !arg.startsWith('--'));
const hostDomain = (args.find((arg) => arg.startsWith('--host-domain=')) || '').slice('--host-domain='.length);

if (hostDomain && !/^[a-z0-9-]+$/.test(hostDomain)) {
	console.error(`Invalid --host-domain: ${hostDomain}`);
	process.exit(1);
}

/** The host's copy: build/ with every '3d-viewer-block' text domain replaced by the host's. */
const hostCopy = (dest) => {
	mkdirSync(dest, { recursive: true });
	cpSync(join(out, 'build'), join(dest, 'build'), { recursive: true });
	cpSync(join(out, 'index.php'), join(dest, 'index.php'));
	cpSync(join(out, 'VERSION'), join(dest, 'VERSION'));
	let changed = 0;
	for (const file of readdirSync(join(dest, 'build'))) {
		const path = join(dest, 'build', file);
		let text = readFileSync(path, 'utf8');
		const before = text;
		if (file.endsWith('.php')) text = text.replace(/'3d-viewer-block'/g, `'${hostDomain}'`);
		if (file.endsWith('.js')) {
			text = text.replace(/"3d-viewer-block"\)/g, `"${hostDomain}")`).replace(/"textdomain":"3d-viewer-block"/g, `"textdomain":"${hostDomain}"`);
		}
		// The Help panel's "Rate Plugin" link is built from this slug: it must open the host's review page.
		if (file === 'index.js') {
			if (!/slug:"3d-viewer-block"/.test(text)) {
				console.error('index.js no longer holds slug:"3d-viewer-block"; update the review-link rewrite.');
				process.exit(1);
			}
			text = text.replace(/slug:"3d-viewer-block"/g, `slug:"${hostDomain}"`);
		}
		if (file === 'block.json') text = text.replace(/"textdomain":\s*"3d-viewer-block"/, `"textdomain": "${hostDomain}"`);
		if (text !== before) {
			writeFileSync(path, text);
			changed++;
		}
	}
	console.log(`Text domain set to "${hostDomain}" in ${changed} build files.`);
};

if (target) {
	const dest = resolve(root, target);
	if (!existsSync(dirname(dest))) {
		console.error(`Target parent folder does not exist: ${dirname(dest)}`);
		process.exit(1);
	}
	rmSync(dest, { recursive: true, force: true });
	if (hostDomain) {
		hostCopy(dest);
	} else {
		cpSync(out, dest, { recursive: true });
	}
	console.log(`Copied to ${dest}.`);
}
