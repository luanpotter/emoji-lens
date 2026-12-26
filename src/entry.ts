import { EmojiUtils } from './emoji-utils.js';
import type { Emoji } from './emoji.js';
import { toSearchText } from './search-text.js';

/** An emoji with the extra fields that searching needs. */
export interface Entry extends Emoji {
	/** The emoji without variation selectors. */
	key: string;
	/** The name, as search text. */
	searchName: string;
	/** The search name, split into words. */
	searchNameWords: string[];
	/** The keywords, as search text. */
	searchKeywords: string[];
}

export const toKey = (text: string): string => EmojiUtils.stripVariationSelectors(text).trim();
export const toEmoji = ({ emoji, name, keywords }: Entry): Emoji => ({ emoji, name, keywords: [...keywords] });
export const toEntry = ({ emoji, name, keywords }: Emoji): Entry => {
	const searchName = toSearchText(name);
	return {
		emoji,
		key: toKey(emoji),
		name,
		searchName,
		searchNameWords: searchName.split(' '),
		keywords: unique(keywords),
		searchKeywords: unique(keywords.map(toSearchText)),
	};
};

const unique = (words: string[]): string[] => [...new Set(words)];
