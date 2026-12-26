---
layout: ../../layouts/Layout.astro
title: Customizing
description: Add, override, and filter emojis and keywords.
---

All of these are options of the `new EmojiLens()` constructor, and you can combine them.

## Filters

`exclude` takes a list of filters. By default, it has everything in `EmojiFilters`, which is a basic decluttering
suitable for user searches:

| Filter     | Removes                 | Keeps       |
| ---------- | ----------------------- | ----------- |
| `flags`    | 🇧🇷 🇯🇵 🇪🇺 🏳️‍🌈             | 🏁 🚩 🏴‍☠️    |
| `gendered` | 👨‍🌾 👩‍🌾, if there is a 🧑‍🌾 | 🧑‍🌾 👩 👨 👸 |
| `families` | 👨‍👩‍👧 🧑‍🧑‍🧒 and the like      | 👪          |

Your list replaces the default one. A filter is just a function that returns whether to leave an emoji out, so you can
write your own, or re-use the defaults:

```ts
import { type EmojiFilter, EmojiFilters, EmojiLens } from 'emoji-lens';

const extinct: EmojiFilter = emoji => emoji === '🦤';

// keeps flags, but not the dodo
const lens = new EmojiLens({
  exclude: [EmojiFilters.gendered, EmojiFilters.families, extinct],
});

// keeps everything
const everything = new EmojiLens({ exclude: [] });
```

## Keywords

`extraKeywords` adds words that find an emoji, on top of the ones it already has:

```ts
import { EmojiLens } from 'emoji-lens';

const lens = new EmojiLens({
  extraKeywords: { '🦤': ['kiwi'], '🦖': ['boss', 'final boss'] },
});
```

It throws if an emoji is not in the list, or is excluded, as the words would never find anything.

emoji-lens also comes with some extra keywords of its own, for general words that are missing from
[emojilib](https://github.com/muan/emojilib), such as `forest` or `storm`. To leave them out, use
`useDefaultExtras: false`. It does not affect `extraKeywords`.

## Overrides

`overrides` gives names to emojis. If one is not in the list yet, it gets added:

```ts
import { EmojiLens } from 'emoji-lens';

const lens = new EmojiLens({
  overrides: { '🐉‍🔥': 'fire dragon', '🦤': 'dodo bird' },
  extraKeywords: { '🐉‍🔥': ['boss'] },
});
```

- New emojis start without keywords, so add them with `extraKeywords`.
- Renamed ones keep the keywords they had.
- `exclude` does not apply here: if you name it, it is in the list.

You can, for example, add newer emojis that `emojilib` has not picked up yet.

> Very new emojis (even some that `emojilib` has) show up as empty boxes on systems and fonts that don't have them yet.

## Bare Lookup

If you would rather not have emojis in your code, `EmojiUtils.byName` turns a name into its emoji:

```ts
import { EmojiLens, EmojiUtils } from 'emoji-lens';

const lens = new EmojiLens({
  extraKeywords: { [EmojiUtils.byName('dodo')]: ['kiwi'] },
});
```

It throws if no emoji has that exact name.

## Default Limit

`defaultLimit` sets how many results a search returns at most, instead of 10. Each search can still set its own `limit`:

```ts
import { EmojiLens } from 'emoji-lens';

const lens = new EmojiLens({ defaultLimit: 20 });

lens.search('face'); // up to 20
lens.search('face', { limit: 5 }); // up to 5
```
