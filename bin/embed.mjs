/**
 * Assemble the folder that host plugins (3D Viewer, 3D Viewer Premium) ship.
 *
 *   node bin/embed.mjs            -> writes embed/3d-viewer-block/
 *   node bin/embed.mjs <target>   -> also copies that folder over <target>
 *
 * The target form overwrites files in another plugin. Only run it on request.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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

const target = process.argv[2];
if (target) {
	const dest = resolve(root, target);
	if (!existsSync(dirname(dest))) {
		console.error(`Target parent folder does not exist: ${dirname(dest)}`);
		process.exit(1);
	}
	rmSync(dest, { recursive: true, force: true });
	cpSync(out, dest, { recursive: true });
	console.log(`Copied to ${dest}.`);
}
