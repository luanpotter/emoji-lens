import { describe, expect, it } from 'vitest';

import { EmojiLens, EmojiUtils } from '../src/index.js';

describe('byName', () => {
	it('returns the emoji with that exact name, ignoring case', () => {
		expect(EmojiUtils.byName('dodo')).toBe('🦤');
		expect(EmojiUtils.byName('Evergreen Tree')).toBe('🌲');
		expect(EmojiUtils.byName('keycap #')).toBe('#️⃣');
	});

	it('includes what a lens excludes by default', () => {
		expect(EmojiUtils.byName('man in tuxedo')).toBe('🤵‍♂️');
	});

	it('throws for an unknown name', () => {
		expect(() => EmojiUtils.byName('tree')).toThrow("No emoji is named 'tree'");
	});

	it('can be used in the options of a lens', () => {
		const lens = new EmojiLens({ extraKeywords: { [EmojiUtils.byName('dodo')]: ['kiwi bird'] } });
		expect(lens.search('kiwi bird')[0]?.emoji).toBe('🦤');
	});
});

describe('isEmoji', () => {
	it.each(['🌲', '👍🏽', '🇧🇷', '🧑\u200D🌾', '#\uFE0F\u20E3', '\u{1F6E1}\uFE0F'])('accepts %s', text => {
		expect(EmojiUtils.isEmoji(text)).toBe(true);
	});

	it.each(['', '1', '#', 'dodo', '🌲🌲', '🌲 '])('rejects %j', text => {
		expect(EmojiUtils.isEmoji(text)).toBe(false);
	});

	it('rejects custom combinations and missing variation selectors', () => {
		expect(EmojiUtils.isEmoji('🐉\u200D🔥')).toBe(false);
		expect(EmojiUtils.isEmoji('\u{1F6E1}')).toBe(false);
	});
});

describe('stripVariationSelectors', () => {
	it('makes the text and color versions of an emoji equal', () => {
		expect(EmojiUtils.stripVariationSelectors('\u{1F6E1}\uFE0F')).toBe('\u{1F6E1}');
		expect(EmojiUtils.stripVariationSelectors('\u{1F6E1}\uFE0E')).toBe('\u{1F6E1}');
	});

	it('removes all of them, keeping the other invisible characters', () => {
		const eyeInSpeechBubble = '\u{1F441}\uFE0F\u200D\u{1F5E8}\uFE0F';
		expect(EmojiUtils.stripVariationSelectors(eyeInSpeechBubble)).toBe('\u{1F441}\u200D\u{1F5E8}');
	});

	it('leaves other emojis alone', () => {
		expect(EmojiUtils.stripVariationSelectors('🌲')).toBe('🌲');
	});
});
