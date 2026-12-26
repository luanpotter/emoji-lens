import { matchSorter, rankings } from 'match-sorter';

import { EmojiFilters, type EmojiFilter } from './emoji-filters.js';
import type { Emoji, EmojiString } from './emoji.js';
import { toEmoji, toEntry, toKey, type Entry } from './entry.js';
import { DEFAULT_EXTRAS } from './extra-keywords.js';
import { findByName } from './find-by-name.js';
import { toSearchText } from './search-text.js';
import { UPSTREAM_EMOJIS } from './upstream.js';

/** How to customize the list of an {@link EmojiLens}. */
export interface EmojiLensOptions {
	/**
	 * Which emojis from the full list to leave out.
	 * Defaults to all of {@link EmojiFilters}; pass `[]` to keep everything.
	 */
	exclude?: EmojiFilter[];
	/** Names, by emoji. Registers or overrides emojis from the full list, even if excluded. */
	overrides?: Record<EmojiString, string>;
	/**
	 * Keywords to add, by emoji, including any in `overrides`.
	 * Throws if an emoji is not registered, or is excluded.
	 */
	extraKeywords?: Record<EmojiString, string[]>;
	/**
	 * Whether to include EmojiLens curated extra keywords, for general words that emojilib is missing, e.g. `forest` for 🌲.
	 * Defaults to true. Either way, `extraKeywords` are added.
	 */
	useDefaultExtras?: boolean;
	/**
	 * How many emojis each search returns at most, unless it sets its own `limit`.
	 * Defaults to 10.
	 */
	defaultLimit?: number;
}

/** How to customize a single {@link EmojiLens.search}. */
export interface SearchOptions {
	/** How many emojis to return at most. Defaults to the `defaultLimit` of the lens. */
	limit?: number;
}

/**
 * Earlier keys win when two emojis match equally well.
 * `searchNameWords` puts a whole word in the name above an equal match in the keywords, e.g. 🌲 above 🍃 for "tree".
 */
const SEARCH_KEYS = ['key', 'searchName', 'searchNameWords', 'searchKeywords'] satisfies (keyof Entry)[];

/**
 * A searchable list of emojis.
 *
 * @example
 * ```ts
 * const lens = new EmojiLens({ extraKeywords: { '🦤': ['kiwi'] } });
 * lens.search('tree', { limit: 3 }).map(({ emoji }) => emoji); // ['🌲', '🌳', '🌴']
 * ```
 */
export class EmojiLens {
	private readonly entries: Map<string, Entry>;
	private readonly defaultLimit: number;

	constructor({
		exclude = Object.values(EmojiFilters),
		overrides = {},
		extraKeywords = {},
		useDefaultExtras = true,
		defaultLimit = 10,
	}: EmojiLensOptions = {}) {
		this.defaultLimit = defaultLimit;

		const extras = useDefaultExtras ? DEFAULT_EXTRAS : {};
		const entries = UPSTREAM_EMOJIS.filter(({ emoji }) => !exclude.some(isExcluded => isExcluded(emoji)))
			.map(source => ({ ...source, keywords: [...source.keywords, ...(extras[source.emoji] ?? [])] }))
			.map(toEntry);
		this.entries = new Map(entries.map(entry => [entry.key, entry]));

		for (const [emoji, name] of Object.entries(overrides)) {
			const entry = toEntry({ emoji, keywords: [], ...this.findByEmoji(emoji), name });
			this.entries.set(entry.key, entry);
		}

		for (const [emoji, keywords] of Object.entries(extraKeywords)) {
			const entry = this.entries.get(toKey(emoji));
			if (!entry) {
				throw new Error(`Cannot add keywords to unknown or excluded emoji '${emoji}'. To register it, use overrides.`);
			}
			this.entries.set(entry.key, toEntry({ ...entry, keywords: [...entry.keywords, ...keywords] }));
		}
	}

	/** All emojis in the list. */
	get emojis(): Emoji[] {
		return [...this.entries.values()].map(toEmoji);
	}

	/**
	 * Finds emojis by name, keyword, or the emoji itself, best matches first. Ignores case and punctuation.
	 * An empty query finds nothing.
	 */
	search(query: string, { limit = this.defaultLimit }: SearchOptions = {}): Emoji[] {
		const text = toSearchText(toKey(query));
		if (!text) {
			return [];
		}
		const matches = matchSorter([...this.entries.values()], text, {
			keys: SEARCH_KEYS,
			// drops weaker matches, such as the middle of a word
			threshold: rankings.WORD_STARTS_WITH,
		});
		return matches.slice(0, limit).map(toEmoji);
	}

	/** Looks up a single emoji, with or without variation selectors. */
	findByEmoji(emoji: EmojiString): Emoji | undefined {
		const entry = this.entries.get(toKey(emoji));
		return entry && toEmoji(entry);
	}

	/**
	 * Looks up a single emoji by its exact name, ignoring case. Unlike `search`, it never returns a similar one.
	 * Throws in the rare case that several share the name.
	 */
	findByName(name: string): Emoji | undefined {
		return findByName(this.emojis, name);
	}
}
