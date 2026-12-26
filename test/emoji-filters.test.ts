import { describe, expect, it } from 'vitest';

import { EmojiFilters, EmojiLens } from '../src/index.js';

const WALES = '\u{1F3F4}\u{E0067}\u{E0062}\u{E0077}\u{E006C}\u{E0073}\u{E007F}';

it('has at most one filter for each emoji', () => {
	const filters = Object.values(EmojiFilters);
	const overlapping = new EmojiLens({ exclude: [] }).emojis.filter(({ emoji }) => {
		return filters.filter(matches => matches(emoji)).length > 1;
	});
	expect(overlapping).toEqual([]);
});

describe('flags', () => {
	it.each(['🇧🇷', WALES, '🏳️‍🌈', '🏳️‍⚧️'])('matches %s', emoji => {
		expect(EmojiFilters.flags(emoji)).toBe(true);
	});

	it.each(['🏁', '🚩', '🏳️', '🏴', '🏴‍☠️'])('does not match %s', emoji => {
		expect(EmojiFilters.flags(emoji)).toBe(false);
	});
});

describe('gendered', () => {
	it.each(['🧙‍♀️', '🏌️‍♂️', '👩‍🚒', '👨‍🦰', '👩‍❤️‍👨'])('matches %s', emoji => {
		expect(EmojiFilters.gendered(emoji)).toBe(true);
	});

	it.each(['🧙', '🏌️', '🧑‍🚒', '👩', '👨', '💑', '👨‍👩‍👧'])('does not match %s', emoji => {
		expect(EmojiFilters.gendered(emoji)).toBe(false);
	});
});

describe('families', () => {
	it.each(['🧑‍🧒', '🧑‍🧑‍🧒‍🧒', '👩‍👦', '👨‍👩‍👧‍👦'])('matches %s', emoji => {
		expect(EmojiFilters.families(emoji)).toBe(true);
	});

	it.each(['👪', '🧑', '🧒', '🧑‍🤝‍🧑', '🧑‍🚒', '👩‍❤️‍👨'])('does not match %s', emoji => {
		expect(EmojiFilters.families(emoji)).toBe(false);
	});
});
