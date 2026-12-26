import { defineCollection } from 'astro:content';

import { writeReference } from './reference.ts';

const reference = defineCollection({
	loader: {
		name: 'reference',
		load: async ({ store, renderMarkdown }) => {
			store.set({ id: 'reference', data: {}, rendered: await renderMarkdown(await writeReference()) });
		},
	},
});

export const collections = { reference };
