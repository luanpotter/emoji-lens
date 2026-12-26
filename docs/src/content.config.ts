import { fileURLToPath } from 'node:url';

import { defineCollection } from 'astro:content';

import { writeReference } from './reference.ts';

const reference = defineCollection({
	loader: {
		name: 'reference',
		load: async ({ config, logger, renderMarkdown, store, watcher }) => {
			const update = async () => {
				store.set({ id: 'reference', data: {}, rendered: await renderMarkdown(await writeReference()) });
			};
			await update();

			// only on docs:dev
			const library = fileURLToPath(new URL('../src/', config.root));
			watcher?.add(library);
			watcher?.on('change', path => {
				if (path.startsWith(library)) {
					update().catch((error: Error) => logger.error(error.message));
				}
			});
		},
	},
});

export const collections = { reference };
