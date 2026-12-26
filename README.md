<p align="center">
  <img src="https://raw.githubusercontent.com/luanpotter/emoji-lens/main/docs/public/logo.svg" alt="" width="160" />
</p>

# emoji-lens

[![CI](https://img.shields.io/github/actions/workflow/status/luanpotter/emoji-lens/ci.yml?branch=main&label=CI&style=flat-square)](https://github.com/luanpotter/emoji-lens/actions/workflows/ci.yml?query=branch%3Amain)
[![types](https://img.shields.io/npm/types/emoji-lens?style=flat-square)](https://www.npmjs.com/package/emoji-lens)
[![license](https://img.shields.io/npm/l/emoji-lens?style=flat-square)](LICENSE)
[![npm](https://img.shields.io/npm/v/emoji-lens?style=flat-square)](https://www.npmjs.com/package/emoji-lens)
[![docs](https://img.shields.io/badge/docs-luan.xyz%2Fprojects%2Femoji--lens-blue?style=flat-square)](https://luan.xyz/projects/emoji-lens/)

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
