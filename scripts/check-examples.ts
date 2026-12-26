/**
 * Type-checks the `ts` code blocks of all Markdown files against `src`, so that examples can't go stale.
 * Each block is checked on its own, so it has to be complete, imports included.
 */

import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { $ } from 'bun';

const ROOT = join(import.meta.dir, '..');

const CODE_BLOCK = /^[ \t]*```ts\b.*\n([\s\S]*?)^[ \t]*```/gm;

const TSCONFIG = {
	extends: join(ROOT, 'tsconfig.json'),
	compilerOptions: {
		// DOM is for examples that use the console or the page
		lib: ['ES2024', 'DOM'],
		types: [],
		paths: { 'emoji-lens': [join(ROOT, 'src/index.ts')] },
		// examples often declare something just to show it
		noUnusedLocals: false,
	},
	include: ['**/*.ts'],
};

const dir = await mkdtemp(join(tmpdir(), 'emoji-lens-examples-'));
try {
	await Bun.write(join(dir, 'package.json'), JSON.stringify({ type: 'module' }));
	await Bun.write(join(dir, 'tsconfig.json'), JSON.stringify(TSCONFIG));

	const files = [...new Bun.Glob('**/*.md').scanSync(ROOT)].filter(file => !file.includes('node_modules/'));
	for (const file of files) {
		const markdown = await Bun.file(join(ROOT, file)).text();
		for (const { 0: block, 1: code = '', index } of markdown.matchAll(CODE_BLOCK)) {
			const linesBefore = markdown.slice(0, index + block.indexOf('\n') + 1).split('\n').length - 1;
			// the empty lines make the line numbers in errors match the ones in the Markdown file
			await Bun.write(join(dir, file, `line-${linesBefore}.ts`), '\n'.repeat(linesBefore) + code);
		}
	}

	const { exitCode } = await $`${join(ROOT, 'node_modules/.bin/tsc')} --pretty false`.cwd(dir).nothrow();
	process.exitCode = exitCode;
} finally {
	await rm(dir, { recursive: true, force: true });
}
