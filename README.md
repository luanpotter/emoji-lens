# emoji-lens

> [!NOTE]
>
> Work in progress!

Type-safe and customizable emoji search by keyword engine, using [emojilib](https://github.com/muan/emojilib) and
[match-sorter](https://github.com/kentcdodds/match-sorter).

## Install

```bash
npm install emoji-lens
bun add emoji-lens
```

## Usage

```ts
import { EmojiLens } from 'emoji-lens';

const lens = new EmojiLens();

lens.search('tree', { limit: 3 }).map(({ emoji }) => emoji);
// > ['🌲', '🌳', '🌴']

lens.find('🌲')?.name;
// > 'evergreen tree'
```

## Customize

All options are optional:

```ts
import { EmojiFilters, EmojiLens } from 'emoji-lens';

const lens = new EmojiLens({
  // what to leave out; by default, flags, gendered variations and families
  exclude: [EmojiFilters.flags],
  // register new emojis, or rename existing ones
  overrides: { '🐉‍🔥': 'fire dragon' },
  // add your own keywords
  extraKeywords: { '🐉‍🔥': ['boss'], '🦤': ['kiwi'] },
  // skip the extra keywords that come with emoji-lens
  useDefaultExtras: false,
  // how many results to return, unless a search sets its own limit
  defaultLimit: 20,
});
```
