# emoji-lens

Type-safe and customizable emoji search by keyword engine, using [emojilib](https://github.com/muan/emojilib) and
[match-sorter](https://github.com/kentcdodds/match-sorter).

## Install

```bash
npm install emoji-lens
# or
bun add emoji-lens
```

## Usage

```ts
import { EmojiLens } from 'emoji-lens';

const lens = new EmojiLens();

lens.search('tree', { limit: 3 }).map(({ emoji }) => emoji);
// > ['🌲', '🌳', '🌴']

lens.findByEmoji('🌲')?.name;
// > 'evergreen tree'

lens.findByName('dodo')?.emoji;
// > '🦤'
```

## Customize

All options are optional:

```ts
import { EmojiFilters, EmojiLens } from 'emoji-lens';

const lens = new EmojiLens({
  // what to leave out; by default, flags and variations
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

You can also use names instead of emojis:

```ts
import { EmojiLens, EmojiUtils } from 'emoji-lens';

const lens = new EmojiLens({
  extraKeywords: { [EmojiUtils.byName('dodo')]: ['kiwi'] },
});
```
