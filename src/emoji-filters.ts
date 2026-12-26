import type { EmojiString } from './emoji.js';

/** Returns whether an emoji belongs to a group, such as flags. */
export type EmojiFilter = (emoji: EmojiString) => boolean;

/** Pairs of regional letters (🇧🇷), tag sequences (the flag of Wales), and the white flag joined with a symbol (🏳️‍🌈). */
const FLAG = /[\u{1F1E6}-\u{1F1FF}\u{E0020}-\u{E007F}]|^\u{1F3F3}\uFE0F?\u200D/u;

/** Anything joined with ♀ or ♂ (🏌️‍♀️), or starting with a man or woman (👩‍🚒). */
const GENDERED = /\u200D[\u2640\u2642]|^[\u{1F468}\u{1F469}]\u200D/u;

/** One or two adults joined with a child (🧑‍🧑‍🧒, 👩‍👦). */
const FAMILY =
	/^[\u{1F468}\u{1F469}\u{1F9D1}]\u200D(?:[\u{1F468}\u{1F469}\u{1F9D1}]\u200D)?[\u{1F466}\u{1F467}\u{1F9D2}]/u;

/**
 * Default, disjoint groups of emojis to leave out, for {@link EmojiLensOptions.exclude}.
 * You can use or disable these or create your own filters; the defaults avoid clutter of many nearly identical variations in the results.
 */
export const EmojiFilters = {
	/**
	 * Flags of countries, regions, and communities.
	 *
	 * - Removes: 🇧🇷 🇯🇵 🇵🇷 🏴󠁧󠁢󠁥󠁮󠁧󠁿 🇪🇺 🏳️‍🌈 🏳️‍⚧️.
	 * - Keeps: generic flags, such as 🏁 🚩 🏳️ 🏴 🏴‍☠️.
	 */
	flags: (emoji: EmojiString) => FLAG.test(emoji),
	/**
	 * Gendered variations of emojis that also have a neutral version.
	 *
	 * - Removes: 👨‍🌾 👩‍🌾 (keeping 🧑‍🌾), 🤦‍♂️ 🤦‍♀️ (keeping 🤦), 👩‍❤️‍👨 👨‍❤️‍👨 👩‍❤️‍👩 (keeping 💑).
	 * - Keeps: gendered emojis that are not a variation, such as 👩 👨 👭 🤴 👸.
	 */
	gendered: (emoji: EmojiString) => GENDERED.test(emoji) && !FAMILY.test(emoji),
	/**
	 * Families made of a specific combination of adults and children.
	 *
	 * - Removes: 👨‍👩‍👧 👩‍👩‍👦‍👦 👨‍👧 🧑‍🧑‍🧒 🧑‍🧒.
	 * - Keeps: the generic family, 👪.
	 */
	families: (emoji: EmojiString) => FAMILY.test(emoji),
} satisfies Record<string, EmojiFilter>;
