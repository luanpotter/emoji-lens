import type { Emoji } from './emoji.js';

/** Finds the emoji with that exact name, ignoring case. Throws if several share it. */
export const findByName = (emojis: Emoji[], name: string): Emoji | undefined => {
	const text = name.trim().toLowerCase();
	const matches = emojis.filter(emoji => emoji.name.toLowerCase() === text);
	if (matches.length > 1) {
		throw new Error(`Several emojis are named '${name}': ${matches.map(({ emoji }) => emoji).join(' ')}`);
	}
	return matches[0];
};
