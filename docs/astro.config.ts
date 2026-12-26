import { defineConfig } from 'astro/config';

export default defineConfig({
	// the default drops the space of a line break next to a tag, like React does
	compressHTML: true,
	markdown: { shikiConfig: { theme: 'gruvbox-dark-hard' } },
});
