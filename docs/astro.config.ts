import { defineConfig } from 'astro/config';

export default defineConfig({
	// set when hosting under a subpath, e.g. /projects/emoji-lens/; needs the trailing slash
	base: process.env.BASE_PATH ?? '/',
	// the default drops the space of a line break next to a tag, like React does
	compressHTML: true,
	markdown: { shikiConfig: { theme: 'gruvbox-dark-hard' } },
});
