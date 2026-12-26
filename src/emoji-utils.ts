import type { EmojiString } from './emoji.js';
import { EMOJILIB_EMOJIS } from './emojilib.js';
import { findByName } from './find-by-name.js';

/** Invisible characters that pick between the text and color versions of a symbol. */
const VARIATION_SELECTORS = /\p{Variation_Selector}/gu;

/** Helpers to work with emoji strings, without needing an {@link EmojiLens}. */
export const EmojiUtils = {
	/**
	 * Returns the emoji with that exact name, ignoring case. Throws if there is none.
	 *
	 * Looks through the whole emojilib list, including what a lens excludes by default. Meant for writing the options of
	 * a lens with names instead of emojis.
	 *
	 * @example
	 * ```ts
	 * new EmojiLens({ extraKeywords: { [EmojiUtils.byName('dodo')]: ['kiwi'] } });
	 * ```
	 */
	byName: (name: string): EmojiString => {
		const match = findByName(EMOJILIB_EMOJIS, name);
		if (!match) {
			throw new Error(`No emoji is named '${name}'`);
		}
		return match.emoji;
	},
	/**
	 * Removes the invisible characters that pick between the text and color versions of an emoji.
	 *
	 * The same emoji can come with or without them, depending on where it was copied from, so remove them to compare two
	 * emojis. Not meant for display: without them, some emojis show up as black and white symbols.
	 */
	stripVariationSelectors: (emoji: EmojiString): EmojiString => emoji.replace(VARIATION_SELECTORS, ''),
};
