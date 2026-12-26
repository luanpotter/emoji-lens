/**
 * A string with a single unicode emoji, e.g. `🌲`.
 * Only a label: TypeScript accepts any string here.
 */
export type EmojiString = string;

/** An emoji and its associated words (name and keywords). */
export interface Emoji {
	/** The unicode emoji itself, e.g. `🌲`. */
	emoji: EmojiString;
	/** Its proper name, e.g. `evergreen tree`. */
	name: string;
	/** Other words that find it, e.g. `forest`. */
	keywords: string[];
}
