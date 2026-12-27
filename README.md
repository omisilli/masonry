# masonry

Cards of any height in columns — **cascading**, filling the columns with
no gaps between them the way Pinterest does, or in **rows**, each row as
tall as its tallest card (or every card of a row that tall). A gallery of
pictures at their own shapes, a shop's cards with a line more here and
there, notes that open. The columns and the gaps are CSS's; the script
only places the cards, and lays them out again by itself when one is
added, hidden or changes size, gliding them to their new places — and a
card on its way out fades where it stands while the rest close up. No
dependencies.

```sh
npm install @plusguard/masonry
```

```ts
import { initMasonry } from "@plusguard/masonry";
import "@plusguard/masonry/index.css";

initMasonry(); // every grid on the page, those rendered later too
```

### Without a build step

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@plusguard/masonry@1.1.2/index.css" />
<script type="module">
    import { initMasonry } from "https://cdn.jsdelivr.net/npm/@plusguard/masonry@1.1.2/dist/index.js";
    initMasonry();
</script>
```

## The markup

```html
<div data-pg-masonry>                           <!-- the grid -->
    <article>…</article>                         <!-- each child is a card -->
    <article data-pg-masonry-span="2">…</article> <!-- two columns wide -->
    <article>…</article>
</div>
```

Any element can be a card, and a card's look is the site's. A picture in a
card sits in its `pg-imageGroup` box with the shape on the box —
`aspect-ratio: 3 / 4` — so the card is as tall before the picture loads as
after: the grid is right from the first paint. A picture without a box,
or text that wraps anew, is followed too — the grid lays itself out again
when it loads — but the cards under it move once.

## What it does

### Cascading — the default

- **The shortest column.** Each card goes to the column that ends highest,
  which leaves the fewest gaps; of two the same, the one on the left.
- **Left to right:** `data-pg-masonry-order="row"` on the grid sends the
  cards across in the order they are written, a column each in turn —
  card 4 under card 1 in three columns. The columns end less evenly, but
  the eye, a screen reader and the Tab key take them in the same order.
  Where that order matters — numbered results, a sorted list — write it.

### Rows

`data-pg-masonry-layout="rows"` on the grid: the cards go row by row,
left to right in the order they are written; each row is as tall as its
tallest card and the next starts under it. A card that does not fit what
is left of a row starts the next one. Cards stand at the top of their
row.

```html
<div data-pg-masonry data-pg-masonry-layout="rows" data-pg-masonry-stretch>…</div>
```

- **The same height:** `data-pg-masonry-stretch` makes the cards of a row
  as tall as each other — a shop's cards, a price at the foot of each:
  make the card a flex column and push the last line down
  (`margin-top: auto`). The script writes each card's `height`.
- Rows are what CSS grid does by itself — and before the script, and
  without it, the grid looks the same. The script adds what CSS cannot:
  the cards glide when the order, the columns or the cards change, and a
  card goes out fading.

### Both

- **Wide cards:** `data-pg-masonry-span="2"` (or 3, 4) — as wide as two
  columns, at the height where both are free. Never wider than the grid:
  on a phone of two columns a `3` is two.
- **Right to left:** in a `dir="rtl"` page the first column is on the
  right.

### By itself

`initMasonry()` once, and every grid watches itself:

- a card **added or taken away** — by a script, by React — or
  **hidden**: the `hidden` attribute, or a class that makes it
  `display: none`; the rest close up;
- a card **out**: `data-pg-masonry-out` (below);
- a card **taller or shorter**: a picture loaded, a card that opens, text
  that wraps anew;
- the grid **wider or narrower**: the window, a sidebar opened beside it;
- a different number of **columns** or **gap** from CSS — a media query,
  a class put on the grid;
- the **order** or the **layout**: cards moved in the markup,
  `data-pg-masonry-order`, `-layout`, `-stretch` or a span changed.

A grid that comes into the page later — a tab, a dialog, a page React
renders — is found and laid out too.

### Moving

A card whose place changes glides there from where it is
(`--pg-masonry-duration`, `--pg-masonry-easing`) — taken over halfway if it
changes again. A card that comes in fades up into its place, and goes on
fading if the others move meanwhile. Nothing
moves on the first layout, when the grid itself changes width (the
window resized: the cards jump with it, nothing lags behind), or with
reduced motion. More or fewer columns in the same width — a class, an
attribute the CSS reads — and they glide.

### Out, fading

`hidden` takes a card away at once. `data-pg-masonry-out` takes it away
slowly: the card fades where it stands — out of the layout, so the rest
close up at the same time — and then stays out of sight; it cannot be
clicked on its way. Take the attribute away and the card comes back,
fading up into its place — halfway out, it turns round. The attribute is
the state: set it and take it away, by hand, by a filter (this is how
`@plusguard/isotope` filters a masonry grid), by React; the `hidden` it
leads to is the script's, and goes with it. Without the script an out
card is simply hidden.

The script writes each card's `width` and its place, `translate`. A hover
that lifts or turns a card belongs on something inside it — the card's
picture box, its inner wrapper — not on the card itself.

### Before the script

The cards stand in a plain grid of the same columns and gaps, at the top
of their rows — never an empty page, never a pile — and wide cards span
their columns. When the script has laid the grid out it writes
`data-pg-masonry-ready`.

## CSS

Set on the grid or anything around it, per screen size with media queries
or Tailwind's arbitrary properties
(`[--pg-masonry-columns:1] sm:[--pg-masonry-columns:2]`):

| Variable | Default | What |
| -------- | ------- | ---- |
| `--pg-masonry-columns` | `2` · `3` from 48rem · `4` from 80rem | How many columns — a whole number |
| `--pg-masonry-gap` | `1rem` | Between the columns |
| `--pg-masonry-row-gap` | the gap | Between the cards in a column, between the rows |
| `--pg-masonry-duration` | `400ms` | A card gliding, coming, going; `0s`: it jumps |
| `--pg-masonry-easing` | `cubic-bezier(0.2, 0, 0, 1)` | Its easing — any CSS easing |

The defaults sit in `:where()`: any rule of the site's wins. The grid's
height is written by the script — the longest column — so what comes after
it follows on; its padding is kept.

## Attributes

| Attribute | On | |
| --------- | -- | --- |
| `data-pg-masonry` | the grid | Each child element is a card |
| `data-pg-masonry-layout` | the grid | `rows`: row by row; without it, cascading |
| `data-pg-masonry-stretch` | the grid | Rows: the cards of a row as tall as each other |
| `data-pg-masonry-order` | the grid | Cascading, `row`: left to right in the order written |
| `data-pg-masonry-span` | a card | `2`, `3`, `4`: as wide as that many columns |
| `data-pg-masonry-out` | a card | Out: it fades, the rest close up; taken away, it comes back |
| `hidden` | a card | Left out at once; the rest close up |
| `data-pg-masonry-ready` | the grid | Written by the script: laid out |

## From code

```ts
import { layoutMasonry } from "@plusguard/masonry";

layoutMasonry();               // every grid, now
layoutMasonry(".shop");        // one, by selector or element
```

Rarely needed: the grids watch themselves. After every layout a grid says
so:

```ts
grid.addEventListener("pg-masonry:layout", (e) => {
    e.detail.columns; // 3
    e.detail.cards;   // 12 — the ones shown
    e.detail.layout;  // "cascade" or "rows"
});
```

## Cards from the server

Grey ones first, then the real ones — which way depends on what comes:

- **The whole grid:** give the grey cards a grid of their own and put the
  real grid in its place. A new grid is laid out at once: nothing fades or
  glides, and with grey boxes of the same shapes nothing moves. Cards
  swapped inside one grid would each fade in as new.
- **One card more:** add it grey and fill it in place — the same element, or
  the same `key` in React. It comes in once; the rest glide only if its
  words are taller than the grey was.

[In practice](#in-practice-with-our-other-packages) does both.

## With Lenis

The grid is placed in the page, not against the scroll, so Lenis's scroll
and the browser's own are the same to it. One thing is worth a line: when
the grid grows or shrinks — cards added, hidden, opened — Lenis learns the
page's new height by itself, but a quarter of a second later (it waits for
the resizing to settle). Scrolled to the end in that moment, the page
stops at the old end. Tell Lenis at once, after each layout:

```js
document.addEventListener("pg-masonry:layout", () => lenis.resize(), true);
```

The event is the grid's own and does not bubble; heard on its way down —
the `true` — one listener has every grid's, those that come later too. In
React, with `lenis/react`:

```tsx
const lenis = useLenis();

useEffect(() => {
    if (!lenis) return;
    const resize = () => lenis.resize();
    document.addEventListener("pg-masonry:layout", resize, true);
    return () => document.removeEventListener("pg-masonry:layout", resize, true);
}, [lenis]);
```

## React (Next)

```tsx
"use client";

import { useEffect } from "react";
import { initMasonry } from "@plusguard/masonry";

export function MasonryInit() {
    useEffect(() => initMasonry(), []);
    return null;
}
```

Mount it once, high in the tree; the grids are plain markup anywhere in
it. React keeps the list — adds, removes, hides, reorders the cards — and
the grid sees it: nothing to call. JSX writes `data-pg-masonry=""` for the
bare attribute. If `initMasonry` is called again before the first cleanup
runs (React remounting in development), only the newest call answers; the
cleanup lets go of every grid and takes away what the script wrote. See
[`examples/react/Example.tsx`](examples/react/Example.tsx): the same page
as the static example, the same switches in the address.

## Example

[`examples/static/index.html`](examples/static/index.html) — a gallery of
pictures at their own shapes, the first two columns wide, and among them
two videos (one standing, a reel), YouTube, Vimeo and a map — one
gallery, each opening with `@plusguard/fancybox` in the page's order; a
shop's numbered cards four ways — cascading, cascading left to right,
rows, rows of the same height — switched live; notes that open, come,
fade out, hide and shuffle; and a grid of one, two and three columns by
screen width — with columns (`?columns`), the gap (`?gap`), the browser's
own scroll or Lenis (`?lenis`), light or dark.
The photos are from [Unsplash](https://unsplash.com/license); the words
are made up. The YouTube and Vimeo videos and the map are shown from their
own sites.

The same page in React: [`examples/react`](examples/react).

## In practice, with our other packages

The same page as we would build it on a site:
[`examples/in-practice/static`](examples/in-practice/static/index.html),
[`examples/in-practice/react`](examples/in-practice/react/Example.tsx), and
the look they share, [`example.css`](examples/in-practice/example.css).

| Package            | Does there                                                         |
| ------------------ | ------------------------------------------------------------------ |
| fancybox           | Opens the gallery's pictures, films and map                        |
| skeleton           | Grey before the data: the gallery and the shop, a card added       |
| image              | Each picture's box grey until its file is there                    |
| loading-progress   | The line at the top: the page, a card added, a picture opened      |
| scrollbar, Lenis   | The page's scroll and its bar; either can be left out              |

The pictures are AVIF with a JPEG beside, each in several widths, so a
phone's column does not fetch a computer's file. The box at the top left is
the demo's: how long the made-up server takes.

## The name

Masonry is what a grid like this has long been called, and the name our
team knows it by. This package has no relation to Metafizzy's Masonry
library and holds none of its code: it is written from scratch.

## License

MIT
