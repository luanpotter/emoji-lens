// this is emojilib's main file, but importing it by name gives the wrong types
import emojilib from 'emojilib/dist/emoji-en-US.json' with { type: 'json' };

import type { Emoji, EmojiString } from './emoji.js';

/** Better names for the emojis that share one in emojilib. The original stays as a keyword. */
const FIXED_NAMES: Record<EmojiString, string> = {
	'#️⃣': 'keycap #', // was "keycap_"
	'*️⃣': 'keycap *', // was "keycap_"
	'🤵': 'person in tuxedo', // was "man_in_tuxedo", like 🤵‍♂️
	'🧔': 'person beard', // was "man_beard", like 🧔‍♂️
};

/** In emojilib, the first word of each emoji is its name, and spaces are underscores. */
const fromEmojilib = ([emoji, words]: [string, string[]]): Emoji => {
	const [name = '', ...keywords] = words.map(word => word.replaceAll('_', ' ').trim());
	const fixedName = FIXED_NAMES[emoji];
	return fixedName ? { emoji, name: fixedName, keywords: [name, ...keywords] } : { emoji, name, keywords };
};

export const EMOJILIB_EMOJIS = Object.entries(emojilib).map(fromEmojilib);
