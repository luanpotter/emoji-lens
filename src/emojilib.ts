// this is emojilib's main file, but importing it by name gives the wrong types
import emojilib from 'emojilib/dist/emoji-en-US.json' with { type: 'json' };

import type { Emoji } from './emoji.js';

/** In emojilib, the first word of each emoji is its name, and spaces are underscores. */
const fromEmojilib = ([emoji, words]: [string, string[]]): Emoji => {
	const [name = '', ...keywords] = words.map(word => word.replaceAll('_', ' '));
	return { emoji, name, keywords };
};

export const EMOJILIB_EMOJIS = Object.entries(emojilib).map(fromEmojilib);
