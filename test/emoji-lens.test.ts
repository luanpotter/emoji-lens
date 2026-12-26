import emojilib from 'emojilib/dist/emoji-en-US.json' with { type: 'json' };
import { describe, expect, it } from 'vitest';

import { EmojiLens, type EmojiLensOptions, type SearchOptions } from '../src/index.js';

const search = (query: string, options?: SearchOptions, lensOptions?: EmojiLensOptions): string[] => {
	return new EmojiLens(lensOptions).search(query, options).map(({ emoji }) => emoji);
};

describe('search', () => {
	it('ranks names above keywords', () => {
		expect(search('tree', { limit: 3 })).toEqual(['🌲', '🌳', '🌴']);
		expect(search('fire', { limit: 1 })).toEqual(['🔥']);
		expect(search('bow', { limit: 1 })).toEqual(['🏹']);
	});

	it('finds unfinished words', () => {
		expect(search('skul', { limit: 1 })).toEqual(['💀']);
	});

	it('does not match in the middle of a word', () => {
		expect(search('wolf')).toEqual(['🐺']);
	});

	it('finds the emoji itself, with or without its variation selector', () => {
		expect(search('🛡️', { limit: 1 })).toEqual(['🛡️']);
		expect(search('\u{1F6E1}', { limit: 1 })).toEqual(['🛡️']);
	});

	it('finds nothing for an empty query', () => {
		expect(search('')).toEqual([]);
		expect(search('  ')).toEqual([]);
	});

	it('limits the results to its own limit, then the one of the lens, then 10', () => {
		expect(search('face')).toHaveLength(10);
		expect(search('face', {}, { defaultLimit: 5 })).toHaveLength(5);
		expect(search('face', { limit: 20 }, { defaultLimit: 5 })).toHaveLength(20);
	});
});

describe('extraKeywords', () => {
	it('adds keywords, keeping the name and the other keywords', () => {
		const lens = new EmojiLens({ extraKeywords: { '🦤': ['kiwi bird'] } });
		const original = new EmojiLens().find('🦤');
		expect(lens.search('kiwi bird', { limit: 1 })).toEqual([
			{ emoji: '🦤', name: 'dodo', keywords: [...(original?.keywords ?? []), 'kiwi bird'] },
		]);
	});

	it('accepts emojis with or without their variation selector', () => {
		expect(search('aegis', { limit: 1 }, { extraKeywords: { '\u{1F6E1}': ['aegis'] } })).toEqual(['🛡️']);
	});

	it('keeps names and keywords as written, and ignores case when searching', () => {
		const lens = new EmojiLens({ overrides: { '🐍': 'Python' }, extraKeywords: { '🐍': ['Snake_Case'] } });
		expect(lens.find('🐍')?.name).toBe('Python');
		expect(lens.find('🐍')?.keywords).toContain('Snake_Case');
		expect(lens.search('python', { limit: 1 })).toEqual([lens.find('🐍')]);
		expect(lens.search('SNAKE_CASE', { limit: 1 })).toEqual([lens.find('🐍')]);
	});

	it('throws for an emoji that is not registered', () => {
		expect(() => new EmojiLens({ extraKeywords: { '🐉‍🔥': ['boss'] } })).toThrow("unknown emoji '🐉‍🔥'");
	});
});

describe('overrides', () => {
	const overrides = { '🐉‍🔥': 'fire dragon' };

	it('registers new emojis', () => {
		const lens = new EmojiLens({ overrides });
		expect(lens.search('fire dragon', { limit: 1 })).toEqual([{ emoji: '🐉‍🔥', name: 'fire dragon', keywords: [] }]);
	});

	it('can be given extra keywords too', () => {
		const lens = new EmojiLens({ overrides, extraKeywords: { '🐉‍🔥': ['boss'] } });
		expect(lens.search('boss', { limit: 1 })).toEqual([{ emoji: '🐉‍🔥', name: 'fire dragon', keywords: ['boss'] }]);
	});

	it('renames emojis that are already in the list, keeping their keywords', () => {
		const original = new EmojiLens();
		const lens = new EmojiLens({ overrides: { '🦤': 'kiwi' } });
		expect(lens.find('🦤')).toEqual({ ...original.find('🦤'), name: 'kiwi' });
		expect(lens.emojis).toHaveLength(original.emojis.length);
	});
});

describe('find', () => {
	it('returns the emoji, or undefined for anything else', () => {
		const lens = new EmojiLens();
		expect(lens.find('\u{1F6E1}')?.emoji).toBe('🛡️');
		expect(lens.find('tree')).toBeUndefined();
		expect(lens.find('')).toBeUndefined();
	});
});

describe('emojis', () => {
	it('has everything in emojilib', () => {
		expect(new EmojiLens().emojis.map(({ emoji }) => emoji)).toEqual(Object.keys(emojilib));
	});

	it('has names with spaces, not the underscores of emojilib', () => {
		expect(new EmojiLens().find('😀')?.name).toBe('grinning face');
	});

	it('returns copies, so changing them does not affect the lens', () => {
		const lens = new EmojiLens();
		lens.emojis[0]?.keywords.push('changed');
		expect(lens.emojis[0]?.keywords).not.toContain('changed');
	});
});
