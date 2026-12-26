/**
 * Packs the library, installs it in an empty project, and uses it from there: type-checked in strict mode, and in
 * plain Node.
 *
 * Packs with npm rather than bun because npm is also what publishes it: as of bun 1.5, `bun publish` has no provenance,
 * and no documented support for trusted publishing (https://github.com/oven-sh/bun/issues/22423).
 */

import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { $ } from 'bun';

const ROOT = join(import.meta.dir, '..');

const CONSUMER = `
import { EmojiFilters, EmojiLens, type Emoji, type EmojiLensOptions } from 'emoji-lens';

const options: EmojiLensOptions = { exclude: [EmojiFilters.flags], extraKeywords: { '🦤': ['kiwi bird'] } };
const [first]: Emoji[] = new EmojiLens(options).search('kiwi bird', { limit: 1 });
if (first?.emoji !== '🦤') {
	throw new Error('The packed library did not find the emoji');
}
`;

const TSCONFIG = {
	compilerOptions: { module: 'NodeNext', target: 'ES2024', strict: true, skipLibCheck: false, types: ['node'] },
	include: ['*.ts'],
};

const dir = await mkdtemp(join(tmpdir(), 'emoji-lens-'));
try {
	await $`bun run build`.cwd(ROOT);
	await $`bunx publint --strict`.cwd(ROOT);
	// quiet, as it prints the current version, which is confusing during a release
	await $`npm pack --ignore-scripts --pack-destination ${dir}`.cwd(ROOT).quiet();
	const [tarball] = [...new Bun.Glob('*.tgz').scanSync(dir)];

	await Bun.write(join(dir, 'package.json'), JSON.stringify({ name: 'consumer', private: true, type: 'module' }));
	await Bun.write(join(dir, 'tsconfig.json'), JSON.stringify(TSCONFIG));
	await Bun.write(join(dir, 'index.ts'), CONSUMER);

	await $`npm install --no-audit --no-fund ./${tarball} typescript @types/node`.cwd(dir);
	await $`npx tsc`.cwd(dir);
	await $`node index.js`.cwd(dir);
	console.log('✅ The packed library works, types included');
} finally {
	await rm(dir, { recursive: true, force: true });
}
