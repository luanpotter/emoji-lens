---
layout: ../../layouts/Layout.astro
title: Getting Started
description: Install emoji-lens and search for emojis.
---

## Install

```bash
npm install emoji-lens
# or
bun add emoji-lens
```

It comes with its own types, and it is ESM only. On the server, it needs Node 24 or newer.

## Search

Create an `EmojiLens` once, and use it for all your searches:

```ts
import { EmojiLens } from 'emoji-lens';

const lens = new EmojiLens();

lens.search('tree', { limit: 3 }).map(({ emoji }) => emoji);
// > ['🌲', '🌳', '🌴']
```

You can search by name, by keyword, by a word that is not finished yet, or by the emoji itself:

```ts
import { EmojiLens } from 'emoji-lens';

const lens = new EmojiLens();

lens.search('forest'); // 🌲 🌳
lens.search('skul'); // 💀 first
lens.search('🛡️'); // 🛡️
```

- Case-insensitive, prefix matching, no typo-tolerance.
- Sorted by best match; names are stronger than keywords.

Each result is an object with the `emoji`, `name`, and `keywords`.

The default limit is `10` but can be changed per query or at the Lens level.

## Look Up

When you know exactly which one you want, these return it, or `undefined`:

```ts
import { EmojiLens } from 'emoji-lens';

const lens = new EmojiLens();

lens.findByEmoji('🌲')?.name;
// > 'evergreen tree'

lens.findByName('dodo')?.emoji;
// > '🦤'
```

`findByName` needs the whole name, and throws if several emojis share it. That can only happen if you
[override some of them](../customizing/#overrides). EmojiLens fixes some duplicated names from `emojilib`
out-of-the-box.

## List

`lens.emojis` returns all emojis for this Lens.

## Customize

By default, the list leaves out flags and variations of the same emoji. [Customize it](../customizing/) to change that,
or to add your own words.
