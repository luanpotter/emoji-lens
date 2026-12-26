/** Small additions to Pagefind's search. Does nothing on docs:dev, where the search doesn't exist. */

interface PagefindPage {
	url: string;
	content: string;
	/** The positions of the matches, counted in words of `content`. */
	locations: number[];
}

interface Pagefind {
	search(query: string): Promise<{ results: { data(): Promise<PagefindPage> }[] }>;
}

/** Finds the words of this page that match, including similar ones, e.g. "keyword" for "keywords". */
const findMatchingWords = async (query: string): Promise<string[]> => {
	const { search }: Pagefind = await import(/* @vite-ignore */ `${import.meta.env.BASE_URL}pagefind/pagefind.js`);
	const { results } = await search(query);
	const pages = await Promise.all(results.map(result => result.data()));
	const page = pages.find(({ url }) => new URL(url, location.href).pathname === location.pathname);
	const words = page?.content.split(/\s+/) ?? [];
	const matches = page?.locations.map(i => words[i] ?? '') ?? [];
	// without the punctuation around them
	const trimmed = matches.map(word => word.replace(/^[^\p{L}\p{N}\p{Emoji}]+|[^\p{L}\p{N}\p{Emoji}]+$/gu, ''));
	return [...new Set(trimmed)].filter(word => word !== '');
};

/** Highlights the words in the content, even when they are split across elements, as in code blocks. */
const highlight = (words: string[]) => {
	const content = document.querySelector('[data-pagefind-body]');
	if (!content || !words.length) {
		return;
	}
	const nodes: { node: Node; start: number }[] = [];
	let text = '';
	const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
	while (walker.nextNode()) {
		nodes.push({ node: walker.currentNode, start: text.length });
		text += walker.currentNode.textContent;
	}
	const longestFirst = words.toSorted((a, b) => b.length - a.length).map(word => RegExp.escape(word));
	const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(?:${longestFirst.join('|')})(?![\\p{L}\\p{N}])`, 'gu');
	const ranges = [...text.matchAll(pattern)].map(({ 0: word, index }) => {
		const end = index + word.length;
		const first = nodes.findLast(({ start }) => start <= index)!;
		const last = nodes.findLast(({ start }) => start < end)!;
		const range = new Range();
		range.setStart(first.node, index - first.start);
		range.setEnd(last.node, end - last.start);
		return range;
	});
	CSS.highlights.set('search', new Highlight(...ranges));
};

// set on pages opened from the results
const query = new URLSearchParams(location.search).get('highlight');
if (query) {
	void findMatchingWords(query).then(highlight);
}

/** Shortens the text before the first match, so that the match is in the middle of the line instead of cut off. */
const centerMatch = (excerpt: Element) => {
	const match = excerpt.querySelector('mark');
	const before = match?.previousSibling;
	if (!match || !(before instanceof Text) || excerpt.scrollWidth <= excerpt.clientWidth) {
		return;
	}
	const length = (node: Node) => node.textContent?.length ?? 0;
	// the font is monospaced, so all characters are about as wide
	const lineLength = Math.floor((excerpt.clientWidth / excerpt.scrollWidth) * length(excerpt));
	const available = lineLength - length(match);
	const lengthAfter = length(excerpt) - length(before) - length(match);
	const maxLength = available - Math.min(lengthAfter, Math.floor(available / 2));
	if (length(before) > maxLength) {
		// also drops the word that got cut in half
		before.data = `…${before.data.slice(length(before) - maxLength + 1).replace(/^\S*/, '')}`;
	}
};

const modal = document.querySelector<HTMLElement & { close(): void }>('pagefind-modal');
if (modal) {
	// Some browser extensions use Escape to leave the input, so that it never gets to close the search.
	// Clicks inside the search also leave the input, but should not close it.
	modal.addEventListener('focusout', ({ target, relatedTarget }) => {
		if (target instanceof HTMLInputElement && !relatedTarget && document.hasFocus() && !modal.matches(':active')) {
			modal.close();
		}
	});

	const observer = new MutationObserver(() => {
		modal.querySelectorAll('.pf-result-excerpt, .pf-heading-excerpt').forEach(centerMatch);
	});
	observer.observe(modal, { childList: true, subtree: true });
}
