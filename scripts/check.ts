/** Runs all checks, in parallel. Run it via ./scripts/check.sh */

import { join } from 'node:path';

const ROOT = join(import.meta.dir, '..');

const CHECKS = ['lint', 'type-check', 'test', 'markdown', 'prettier:check', 'no-yaml', 'examples'];
// Prettier goes before markdownlint, which can't wrap long lines itself
const FIXES = ['lint:fix', 'prettier:fix', 'markdown:fix'];

/** Runs a package.json script, printing its output only if it fails. Returns whether it passed. */
const run = async (script: string): Promise<boolean> => {
	const start = performance.now();
	const child = Bun.spawn(['bun', 'run', script], { cwd: ROOT, stdout: 'pipe', stderr: 'pipe' });
	const [stdout, stderr, exitCode] = await Promise.all([
		new Response(child.stdout).text(),
		new Response(child.stderr).text(),
		child.exited,
	]);
	const isPassed = exitCode === 0;
	console.log(`${isPassed ? '✅' : '❌'} ${script} (${((performance.now() - start) / 1000).toFixed(1)}s)`);
	if (!isPassed) {
		console.log(stdout + stderr);
	}
	return isPassed;
};

const args = process.argv.slice(2);
const unknown = args.find(arg => arg !== '--fix');
if (unknown !== undefined) {
	console.error(`❌ Unknown argument '${unknown}'\nUsage: ./scripts/check.sh [--fix]`);
	process.exit(1);
}

const results: boolean[] = [];
if (args.includes('--fix')) {
	// fixes rewrite the same files, so they run one at a time
	for (const script of FIXES) {
		results.push(await run(script));
	}
}
results.push(...(await Promise.all(CHECKS.map(run))));

if (results.includes(false)) {
	console.error('❌ Some checks failed');
	process.exit(1);
}
console.log('✅ All checks passed');
