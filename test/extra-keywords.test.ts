import emojilib from 'emojilib/dist/emoji-en-US.json' with { type: 'json' };
import { describe, expect, it } from 'vitest';

import { DEFAULT_EXTRAS } from '../src/extra-keywords.js';
import { EmojiLens } from '../src/index.js';

describe('DEFAULT_EXTRAS', () => {
	const lens = new EmojiLens();
	const known = new Map<string, string[]>(Object.entries(emojilib));

	it.each(Object.entries(DEFAULT_EXTRAS))('%s is found by %j', (emoji, keywords) => {
		expect(lens.findByEmoji(emoji)?.keywords).toEqual(expect.arrayContaining(keywords));
	});

	// if this fails after updating emojilib, remove the words that it now has
	it.each(Object.entries(DEFAULT_EXTRAS))('%s does not have %j in emojilib yet', (emoji, keywords) => {
		expect(keywords.filter(keyword => known.get(emoji)?.includes(keyword))).toEqual([]);
	});
});
