import { EmojiUtils } from './emoji-utils.js';
import type { Emoji } from './emoji.js';

/** An emoji with the extra fields that searching needs. */
export interface Entry extends Emoji {
	/** The emoji without variation selectors. */
	key: string;
	/** The name, split into words. */
	nameWords: string[];
}

export const toKey = (text: string): string => EmojiUtils.stripVariationSelectors(text).trim();
export const toEmoji = ({ emoji, name, keywords }: Entry): Emoji => ({ emoji, name, keywords: [...keywords] });
export const toEntry = ({ emoji, name, keywords }: Emoji): Entry => ({
	emoji,
	key: toKey(emoji),
	name,
	nameWords: name.split(' '),
	keywords: unique(keywords),
});

const unique = (words: string[]): string[] => [...new Set(words)];
