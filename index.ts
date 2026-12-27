/*
 * masonry — cards of any height laid out in columns: cascading, filling the
 * columns with no gaps between them the way Pinterest does, or in rows.
 *
 *   <div data-pg-masonry>
 *       <article>…</article>
 *       <article data-pg-masonry-span="2">…a wide one…</article>
 *       <article>…</article>
 *   </div>
 *
 *   data-pg-masonry            the grid: each child element is a card
 *   data-pg-masonry-layout     "rows": row by row, left to right in the
 *                              order written, each row as tall as its
 *                              tallest card; without it, cascading
 *   data-pg-masonry-stretch    rows: the cards of a row as tall as each other
 *   data-pg-masonry-order      cascading, "row": cards go left to right in the order
 *                              they are written, a column each in turn;
 *                              without it each goes to the shortest column,
 *                              which leaves the fewest gaps
 *   data-pg-masonry-span="2"   a card: as wide as two columns (or more) —
 *                              never wider than the grid has columns
 *   hidden                     a card: left out; the rest close up
 *   data-pg-masonry-out        a card: out — it fades where it stands while
 *                              the rest close up, then stays out of sight;
 *                              taken away, the card comes back
 *
 * How many columns, and the gaps, are CSS's — --pg-masonry-columns,
 * --pg-masonry-gap, --pg-masonry-row-gap — so a screen width changes them,
 * a class, a Tailwind utility. The script only places the cards.
 *
 * It watches the grid by itself: a card added, taken away or hidden, a
 * picture that loads late, text that wraps anew, the window narrowed — the
 * grid lays itself out again and the cards that move glide to their new
 * places (--pg-masonry-duration, --pg-masonry-easing); a card that comes in
 * fades up. Reduced motion: they jump. When the grid itself changes width
 * — the window resized — they jump too, nothing lags behind; more or fewer
 * columns in the same width, from CSS, and they glide.
 *
 * Before the script runs the cards stand in a plain grid of the same
 * columns, so a page is never empty or piled up.
 *
 * initMasonry() once — grids rendered later answer too; it returns its
 * cleanup. layoutMasonry() lays a grid out again from code. Each grid says
 * pg-masonry:layout after every layout.
 */

export const VERSION = "1.1.1";

const ROOT = "data-pg-masonry";
const ORDER = "data-pg-masonry-order";
const LAYOUT = "data-pg-masonry-layout";
const STRETCH = "data-pg-masonry-stretch";
const OUT = "data-pg-masonry-out";
const SPAN = "data-pg-masonry-span";
/* Written by the script: the cards are placed by it. */
const READY = "data-pg-masonry-ready";

/* Not cards, though they may sit in the grid. */
const NOT_CARDS = new Set(["SCRIPT", "STYLE", "TEMPLATE", "LINK"]);

type Spot = { x: number; y: number };

type Grid = {
    root: HTMLElement;
    /* Where each card was put last — none yet: it is new, and fades up. */
    spots: Map<HTMLElement, Spot>;
    moves: Map<HTMLElement, Animation>;
    /* Cards fading out where they stood. */
    leaving: Map<HTMLElement, Animation>;
    /* Cards the script hid because they are out. */
    hid: Set<HTMLElement>;
    /* Cards whose height the script wrote: rows, stretched. */
    stretched: Set<HTMLElement>;
    /* The grid's width last time: when it changes — the window resized —
       nothing glides. */
    width: number;
    cards: Set<HTMLElement>;
};

const grids = new Map<HTMLElement, Grid>();
let live: object | null = null;
let layoutNow: ((root: HTMLElement) => void) | null = null;

const px = (value: string): number => {
    const n = parseFloat(value);
    return Number.isFinite(n) ? n : 0;
};

/* A time from CSS — 400ms, 0.4s — in ms. */
const ms = (value: string, fallback: number): number => {
    const v = value.trim();
    if (!v) return fallback;
    const n = parseFloat(v);
    if (!Number.isFinite(n)) return fallback;
    return v.endsWith("ms") ? n : v.endsWith("s") ? n * 1000 : n;
};

const reduced = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;

const cardsOf = (root: HTMLElement): HTMLElement[] =>
    [...root.children].filter((el): el is HTMLElement => el instanceof HTMLElement && !NOT_CARDS.has(el.tagName));

/* Where a card is drawn now — mid-glide too. */
const drawnAt = (el: HTMLElement, fallback: Spot): Spot => {
    const parts = getComputedStyle(el).translate.split(" ");
    if (parts[0] === "none") return fallback;
    return { x: px(parts[0]), y: px(parts[1] ?? "0") };
};

function layout(g: Grid, first: boolean): void {
    const { root } = g;
    if (first) root.setAttribute(READY, "");

    const cs = getComputedStyle(root);
    const columns = Math.max(1, Math.round(px(cs.getPropertyValue("--pg-masonry-columns")) || 1));
    const gapX = px(cs.columnGap);
    const gapY = px(cs.rowGap);
    const padLeft = px(cs.paddingLeft);
    const padTop = px(cs.paddingTop);
    const inner = root.clientWidth - padLeft - px(cs.paddingRight);
    const column = Math.max(0, (inner - gapX * (columns - 1)) / columns);
    const rtl = cs.direction === "rtl";
    const rows = root.getAttribute(LAYOUT) === "rows";
    const stretch = rows && root.hasAttribute(STRETCH);
    const row = root.getAttribute(ORDER) === "row";
    const duration = ms(cs.getPropertyValue("--pg-masonry-duration"), 400);
    const easing = cs.getPropertyValue("--pg-masonry-easing").trim() || "cubic-bezier(0.2, 0, 0, 1)";
    const motion = !first && !reduced() && duration > 0;

    const all = cardsOf(root);
    g.cards = new Set(all);

    // Out no longer: the hidden the script wrote goes too.
    g.hid.forEach((el) => {
        if (el.hasAttribute(OUT) && el.parentElement === root) return;
        g.hid.delete(el);
        if (el.parentElement === root) el.hidden = false;
    });
    const shown = all.filter((el) => !el.hidden && el.getClientRects().length > 0);
    const out = shown.filter((el) => el.hasAttribute(OUT));
    const cards = shown.filter((el) => !el.hasAttribute(OUT));

    // Back before it had gone: it turns round from how it is drawn now.
    const back = new Map<HTMLElement, { opacity: string; translate: string }>();
    g.leaving.forEach((fade, el) => {
        if (out.includes(el)) return;
        if (cards.includes(el)) {
            const now = getComputedStyle(el);
            back.set(el, { opacity: now.opacity, translate: now.translate });
        }
        fade.cancel();
        g.leaving.delete(el);
        el.inert = false;
    });

    // Left out — hidden, taken away: when it comes back it is new again.
    g.spots.forEach((_, el) => {
        if (!cards.includes(el) && !out.includes(el)) {
            g.spots.delete(el);
            g.moves.get(el)?.cancel();
            g.moves.delete(el);
        }
    });

    // On its way out: it fades where it is drawn, out of the layout; then
    // it is hidden. Not placed yet, or no motion: hidden at once.
    out.forEach((el) => {
        if (g.leaving.has(el)) return;
        const was = g.spots.get(el);
        if (!motion || !was) {
            el.hidden = true;
            g.hid.add(el);
            return;
        }
        const at = g.moves.has(el) ? drawnAt(el, was) : was;
        g.moves.get(el)?.cancel();
        g.moves.delete(el);
        el.style.translate = `${at.x}px ${at.y}px`;
        el.inert = true;
        const fade = el.animate(
            [
                { opacity: getComputedStyle(el).opacity, translate: `${at.x}px ${at.y}px` },
                { opacity: 0, translate: `${at.x}px ${at.y + 16}px` },
            ],
            { duration, easing, fill: "forwards" },
        );
        g.leaving.set(el, fade);
        fade.onfinish = () => {
            if (g.leaving.get(el) !== fade) return;
            g.leaving.delete(el);
            g.spots.delete(el);
            el.inert = false;
            el.hidden = true;
            g.hid.add(el);
            fade.cancel();
        };
    });

    // Widths first, all of them, then the heights they give.
    const spans = cards.map((el) => Math.min(columns, Math.max(1, Math.round(px(el.getAttribute(SPAN) ?? "1")) || 1)));
    cards.forEach((el, i) => {
        const width = `${column * spans[i] + gapX * (spans[i] - 1)}px`;
        if (el.style.width !== width) el.style.width = width;
    });
    // Their own heights: a stretched card's, without the one written.
    g.stretched.forEach((el) => {
        if (stretch && cards.includes(el)) el.style.removeProperty("height");
        else {
            el.style.removeProperty("height");
            g.stretched.delete(el);
        }
    });
    const heights = cards.map((el) => el.getBoundingClientRect().height);

    let spots: Spot[];
    let content: number;
    if (rows) {
        // Row by row, in the order written; a card that does not fit starts
        // the next row, under the tallest of this one.
        let col = 0;
        let top = 0;
        let line = 0;
        const lineOf: number[] = [];
        const tall: number[] = [0];
        spots = cards.map((_, i) => {
            const span = spans[i];
            if (col > 0 && col + span > columns) {
                top += tall[line] + gapY;
                line++;
                tall.push(0);
                col = 0;
            }
            lineOf.push(line);
            tall[line] = Math.max(tall[line], heights[i]);
            const width = column * span + gapX * (span - 1);
            const x = col * (column + gapX);
            col += span;
            return { x: padLeft + (rtl ? inner - x - width : x), y: padTop + top };
        });
        content = cards.length ? top + tall[line] : 0;
        if (stretch)
            cards.forEach((el, i) => {
                const height = `${tall[lineOf[i]]}px`;
                if (el.style.height !== height) el.style.height = height;
                g.stretched.add(el);
            });
    } else {
        // Each card to the shortest column it fits — or, with order "row", to
        // the next.
        const tops = new Array<number>(columns).fill(0);
        let next = 0;
        spots = cards.map((_, i) => {
            const span = spans[i];
            let col = 0;
            if (row) {
                col = next + span > columns ? 0 : next;
            } else {
                let best = Infinity;
                for (let c = 0; c + span <= columns; c++) {
                    const y = Math.max(...tops.slice(c, c + span));
                    if (y < best - 0.5) {
                        best = y;
                        col = c;
                    }
                }
            }
            const y = Math.max(...tops.slice(col, col + span));
            for (let c = col; c < col + span; c++) tops[c] = y + heights[i] + gapY;
            next = (col + span) % columns;
            const width = column * span + gapX * (span - 1);
            const x = col * (column + gapX);
            return { x: padLeft + (rtl ? inner - x - width : x), y: padTop + y };
        });

        // The grid as tall as its longest column.
        content = cards.length ? Math.max(...tops) - gapY : 0;
    }
    const height = `${cs.boxSizing === "border-box" ? content + padTop + px(cs.paddingBottom) + px(cs.borderTopWidth) + px(cs.borderBottomWidth) : content}px`;
    if (root.style.height !== height) root.style.height = height;

    const still = !motion || Math.abs(inner - g.width) > 0.5;
    g.width = inner;

    cards.forEach((el, i) => {
        const to = spots[i];
        const was = g.spots.get(el);
        const toValue = `${to.x}px ${to.y}px`;
        const running = g.moves.get(el);
        const turned = back.get(el);

        if (still) {
            running?.cancel();
            g.moves.delete(el);
            el.style.translate = toValue;
        } else if (turned) {
            // It was fading out: it comes back from there.
            running?.cancel();
            el.style.translate = toValue;
            const come = el.animate(
                [
                    { opacity: turned.opacity, translate: turned.translate === "none" ? toValue : turned.translate },
                    { opacity: 1, translate: toValue },
                ],
                { duration, easing },
            );
            g.moves.set(el, come);
            come.onfinish = () => g.moves.get(el) === come && g.moves.delete(el);
        } else if (!was) {
            // New here: it fades up into its place.
            running?.cancel();
            el.style.translate = toValue;
            const fade = el.animate(
                [
                    { opacity: 0, translate: `${to.x}px ${to.y + 16}px` },
                    { opacity: 1, translate: toValue },
                ],
                { duration, easing },
            );
            g.moves.set(el, fade);
            fade.onfinish = () => g.moves.get(el) === fade && g.moves.delete(el);
        } else if (Math.abs(was.x - to.x) > 0.5 || Math.abs(was.y - to.y) > 0.5) {
            // Moved: it glides from where it is drawn now — and one still
            // fading in goes on fading. Not moved, it is left alone: the
            // first size a new card reports lays the grid out again, and
            // must not cut its fade short.
            const from = running ? drawnAt(el, was) : was;
            const opacity = running ? getComputedStyle(el).opacity : "1";
            running?.cancel();
            el.style.translate = toValue;
            const glide = el.animate(
                [
                    { opacity, translate: `${from.x}px ${from.y}px` },
                    { opacity: 1, translate: toValue },
                ],
                { duration, easing },
            );
            g.moves.set(el, glide);
            glide.onfinish = () => g.moves.get(el) === glide && g.moves.delete(el);
        }
        g.spots.set(el, to);
    });

    root.dispatchEvent(
        new CustomEvent("pg-masonry:layout", {
            detail: { columns, cards: cards.length, layout: rows ? "rows" : "cascade" },
        }),
    );
}

function forget(g: Grid): void {
    g.moves.forEach((a) => a.cancel());
    // Without the script an out card is hidden by CSS.
    g.leaving.forEach((fade, el) => {
        fade.cancel();
        el.inert = false;
    });
    g.hid.forEach((el) => (el.hidden = false));
    g.stretched.forEach((el) => el.style.removeProperty("height"));
    g.root.removeAttribute(READY);
    g.root.style.removeProperty("height");
    g.cards.forEach((el) => {
        el.style.removeProperty("width");
        el.style.removeProperty("translate");
    });
}

/* Start watching every grid on the page, those rendered later too; returns
   the cleanup for a React effect. Only the newest call answers. */
export function initMasonry(): () => void {
    if (typeof document === "undefined") return () => {};
    const self = {};
    live = self;
    grids.forEach(forget);
    grids.clear();

    let dirty = true;
    let pending = 0;
    const changed = new Set<HTMLElement>();
    const fresh = new Set<HTMLElement>();

    const schedule = (): void => {
        if (!pending) pending = requestAnimationFrame(update);
    };

    // A grid wider or narrower, a card taller or shorter — a picture
    // loaded, text wrapped anew, a card hidden by a class.
    const sizes =
        typeof ResizeObserver === "undefined"
            ? null
            : new ResizeObserver((entries) => {
                  entries.forEach((entry) => {
                      const el = entry.target as HTMLElement;
                      const root = grids.has(el) ? el : (el.parentElement as HTMLElement | null);
                      if (root && grids.has(root)) changed.add(root);
                  });
                  schedule();
              });

    // A card's span, hidden or out; any of the grid's own attributes — a
    // class, a data attribute the page's CSS reads (another package's) —
    // the columns may be other ones now. The script's own writes come back here
    // too, and lay out to the same places: nothing more happens.
    const attrs = new MutationObserver((records) => {
        records.forEach((r) => {
            const el = r.target as HTMLElement;
            const root = grids.has(el) ? el : (el.parentElement as HTMLElement | null);
            if (root && grids.has(root)) changed.add(root);
        });
        schedule();
    });

    const watch = (g: Grid): void => {
        cardsOf(g.root).forEach((el) => {
            if (g.cards.has(el)) return;
            sizes?.observe(el);
            attrs.observe(el, { attributes: true, attributeFilter: [SPAN, "hidden", OUT] });
        });
    };

    const add = (root: HTMLElement): void => {
        const g: Grid = {
            root,
            spots: new Map(),
            moves: new Map(),
            leaving: new Map(),
            hid: new Set(),
            stretched: new Set(),
            width: -1,
            cards: new Set(),
        };
        grids.set(root, g);
        sizes?.observe(root);
        attrs.observe(root, { attributes: true });
        watch(g);
        fresh.add(root);
    };

    const update = (): void => {
        pending = 0;
        if (live !== self) return;
        if (dirty) {
            dirty = false;
            const roots = new Set(document.querySelectorAll<HTMLElement>(`[${ROOT}]`));
            grids.forEach((g, root) => {
                if (roots.has(root)) return;
                forget(g);
                g.cards.forEach((el) => sizes?.unobserve(el));
                sizes?.unobserve(root);
                grids.delete(root);
            });
            roots.forEach((root) => !grids.has(root) && add(root));
        }
        grids.forEach((g, root) => {
            if (fresh.has(root)) {
                layout(g, true);
                return;
            }
            if (!changed.has(root)) return;
            const before = g.cards;
            watch(g);
            layout(g, false);
            before.forEach((el) => !g.cards.has(el) && sizes?.unobserve(el));
        });
        fresh.clear();
        changed.clear();
    };

    // A grid added or taken away anywhere; cards added to or taken from a
    // grid.
    const tree = new MutationObserver((records) => {
        for (const r of records) {
            if (r.type === "attributes") {
                dirty = true;
                continue;
            }
            const target = r.target as HTMLElement;
            if (grids.has(target)) changed.add(target);
            const nodes = [...r.addedNodes, ...r.removedNodes];
            if (nodes.some((n) => n instanceof Element && (n.hasAttribute(ROOT) || !!n.querySelector(`[${ROOT}]`))))
                dirty = true;
        }
        schedule();
    });
    tree.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: [ROOT] });

    // Without ResizeObserver: the window alone.
    const onResize = (): void => {
        grids.forEach((_, root) => changed.add(root));
        schedule();
    };
    if (!sizes) addEventListener("resize", onResize);

    layoutNow = (root) => {
        const g = grids.get(root);
        if (!g) return;
        watch(g);
        layout(g, !root.hasAttribute(READY));
    };

    // The first layout waits for the next frame — still before the page is
    // drawn — so whatever starts with the page is in place by then: another
    // package's attributes, React's other effects, a choice read from the
    // address. Laid out then, nothing moves.
    schedule();

    return () => {
        if (live !== self) return;
        live = null;
        layoutNow = null;
        cancelAnimationFrame(pending);
        tree.disconnect();
        attrs.disconnect();
        sizes?.disconnect();
        removeEventListener("resize", onResize);
        grids.forEach(forget);
        grids.clear();
    };
}

/* Lay a grid out again now — every grid without one. Rarely needed: the
   grids watch themselves. */
export function layoutMasonry(target?: Element | string): void {
    if (typeof document === "undefined" || !layoutNow) return;
    const roots = target
        ? [typeof target === "string" ? document.querySelector(target) : target]
        : [...document.querySelectorAll(`[${ROOT}]`)];
    roots.forEach((root) => root instanceof HTMLElement && grids.has(root) && layoutNow?.(root));
}
