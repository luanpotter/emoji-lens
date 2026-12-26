// these are the main files of both packages, but importing them by name gives wrong or no types
import emojilib from 'emojilib/dist/emoji-en-US.json' with { type: 'json' };
import unicodeEmojis from 'unicode-emoji-json/data-by-emoji.json' with { type: 'json' };

import type { Emoji, EmojiString } from './emoji.js';
import { hasWords } from './search-text.js';

/** The official name of each emoji. The slug, e.g. `woman_s_sandal`, is only to recognize it in emojilib. */
const UNICODE_NAMES: Record<EmojiString, { name: string; slug: string }> = unicodeEmojis;

/** Official names have curly quotes, which are hard to type. */
const straightenQuotes = (text: string): string => text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');

/**
 * Takes the keywords from emojilib, and the name from unicode-emoji-json.
 * In emojilib, the first word is also a name, but often just the slug, or outdated. Outdated ones stay as keywords.
 */
const toEmoji = ([emoji, [emojilibName = '', ...keywords]]: [string, string[]]): Emoji => {
	const { name, slug } = UNICODE_NAMES[emoji] ?? { name: withSpaces(emojilibName), slug: emojilibName };
	const isOutdated = emojilibName !== slug && emojilibName !== name;
	return {
		emoji,
		name: straightenQuotes(name),
		keywords: [...(isOutdated ? [emojilibName] : []), ...keywords].map(withSpaces),
	};
};

/** Some words are slugs, e.g. `outer_space`. */
const withSpaces = (word: string): string => (hasWords(word) ? word.replaceAll('_', ' ').trim() : word);

/** The original list, before a lens customizes it. */
export const UPSTREAM_EMOJIS = Object.entries<string[]>(emojilib).map(toEmoji);
