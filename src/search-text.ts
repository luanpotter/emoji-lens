/** Tells words from emojis and emoticons, e.g. `:D`, where the punctuation is what matters. */
const HAS_WORD = /[\p{L}\p{N}]{2}/u;

/** Punctuation inside a word, e.g. `woman's` or `u.s.`. */
const INSIDE_WORDS = /['’.]/g;

/** Punctuation between words, e.g. `upside-down`. Keeps the symbols that tell apart `keycap #` and `keycap *`. */
const BETWEEN_WORDS = /[^\p{L}\p{M}\p{N}#*]+/gu;

/** Simplifies a text so that case and punctuation do not matter when searching, e.g. `Woman’s` becomes `womans`. */
export const toSearchText = (text: string): string => {
	const lowercase = text.toLowerCase().trim();
	return HAS_WORD.test(lowercase) ? lowercase.replace(INSIDE_WORDS, '').replace(BETWEEN_WORDS, ' ').trim() : lowercase;
};
