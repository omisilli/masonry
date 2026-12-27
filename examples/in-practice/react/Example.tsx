"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { initMasonry } from "@plusguard/masonry";
import { initFancybox } from "@plusguard/fancybox";
import { initImage } from "@plusguard/image";
import { initLoadingProgress, startLoading } from "@plusguard/loading-progress";
import { initScrollbar } from "@plusguard/scrollbar";
import "lenis/dist/lenis.css";
import "@plusguard/masonry/index.css";
import "@plusguard/fancybox/index.css";
import "@plusguard/image/index.css";
import "@plusguard/skeleton/index.css";
import "@plusguard/loading-progress/index.css";
import "@plusguard/scrollbar/index.css";
import "../example.css";
import * as ANSWER from "./data";
// Demo only: the box at the top left. On a site, leave both out.
import { DemoWait, readWait } from "./DemoWait";
import "../demo.css";

/*
 * masonry, in practice: the same page as examples/static, the way we would build it on
 * a site — with our other packages doing their part.
 *
 *   fancybox           opens the gallery's pictures, films and map — as in
 *                      examples/react
 *   skeleton           grey before the data: the gallery and the shop as grids of grey
 *                      cards, each as big as the real one, and a shine over a
 *                      picture's box until its file is there
 *   image              each picture's box is grey until its file is there, and stays
 *                      so if it fails
 *   loading-progress   the line along the top until all of it is there, again while a
 *                      card added is on its way, and for a picture opened, above its
 *                      dialog
 *   scrollbar, Lenis   Plus Scroll: the page's scroll and its bar — what we
 *                      recommend; the page works the same without them. Both stand
 *                      still while a picture is open
 *
 * On the skeleton every site of ours has: .pg-body > .pg-bodyUp + .pg-bodyDown. The
 * pictures and films are examples/static/media's, here in public/media.
 *
 * Next (App Router). Mount once, high in the tree — the root layout:
 *
 *   <body>
 *       <LoadingLine />
 *       <PlusGuard />
 *       <SmoothScroll />
 *       <Bar />
 *       <div className="pg-body">…</div>
 *   </body>
 *
 * On Next, loading-progress wants to hear of a route change as well:
 * doneLoading(), in its README.
 *
 * React keeps the lists — adds, takes away, hides, reorders the cards — and the grid
 * sees it: nothing to call.
 */
export function PlusGuard() {
    // A layout effect: it runs before the page is drawn, so nothing comes in
    // before the packages are there to see it.
    useLayoutEffect(() => {
        const stops = [initLoadingProgress(), initImage(), initMasonry(), initFancybox(), initScrollbar()];

        // A picture opened: the line runs again, until it is there — the one in sight is
        // aria-busy until then, and the line waits for that. On the top layer, after the
        // dialog: seen above it. There at once, no line.
        const onClick = (event: MouseEvent) => {
            // After initFancybox: it has opened by now.
            if (!event.defaultPrevented || !(event.target as Element).closest("a[data-pg-fancybox]")) return;
            const done = startLoading({ delay: 200 });
            const line = document.querySelector<HTMLElement>("[data-pg-loading-progress].line");
            line?.hidePopover();
            line?.showPopover();
            void hold().then(done);
        };
        document.addEventListener("click", onClick);
        return () => {
            document.removeEventListener("click", onClick);
            stops.reverse().forEach((stop) => stop());
        };
    }, []);
    return null;
}

/* Demo only: the made-up server keeps the big one as long as it kept the page's. On a
   site: done() at once, in place of hold().then(done). */
async function hold() {
    const parts = document.querySelectorAll('[data-pg-fancybox-slide][aria-busy="true"] :is(source, [data-pg-fancybox-big], video)');
    const files = [...parts].map((part) => {
        const name = part.matches("source") ? "srcset" : "src";
        const file = part.getAttribute(name) ?? "";
        part.removeAttribute(name);
        if (part instanceof HTMLVideoElement) part.load();
        return [part, name, file] as const;
    });
    await new Promise((here) => setTimeout(here, readWait()));
    files.forEach(([part, name, file]) => {
        if (!part.isConnected) return;
        part.setAttribute(name, file);
        if (part instanceof HTMLVideoElement) part.play().catch(() => {});
    });
}

/* Written "loading": it runs from the first paint, and fills once the page has
   loaded and nothing on it is aria-busy any more. A popover: see onClick above. */
export function LoadingLine() {
    return <div className="line" popover="manual" data-pg-loading-progress="" data-pg-loading-progress-state="loading" suppressHydrationWarning />;
}

/* Plus Scroll, recommended: Lenis and our own bar. Either works without the
   other, and there is nothing to hand over: the bar reads the real scroll, which
   Lenis moves. autoToggle stops Lenis while an open picture locks the page. */
export function SmoothScroll() {
    return (
        <ReactLenis root options={{ autoRaf: true, autoToggle: true }}>
            <LenisHands />
        </ReactLenis>
    );
}

/* Our own bar taken hold of, a glide still running stops there. A grid laid out, the
   page is taller or shorter: Lenis knows at once. The event does not bubble; heard on
   its way down (true), one listener has every grid's. */
function LenisHands() {
    const lenis = useLenis();
    useEffect(() => {
        if (!lenis) return;
        const onPress = (e: PointerEvent) => {
            if ((e.target as Element).closest('[data-pg-scrollbar=""]')) lenis.scrollTo(lenis.scroll, { immediate: true });
        };
        const onLayout = () => lenis.resize();
        addEventListener("pointerdown", onPress, true);
        document.addEventListener("pg-masonry:layout", onLayout, true);
        return () => {
            removeEventListener("pointerdown", onPress, true);
            document.removeEventListener("pg-masonry:layout", onLayout, true);
        };
    }, [lenis]);
    return null;
}

/* The page's bar: the strip along the edge, the grip you hold, the thumb you
   see. Left out, the browser's own shows. */
export function Bar() {
    return (
        <div data-pg-scrollbar="">
            <div data-pg-scrollbar-grip="">
                <div data-pg-scrollbar-thumb="" />
            </div>
        </div>
    );
}

/* The server, played by a timer: on a site, a fetch — or the server's own HTML, with no
   wait at all. It takes as long as the box at the top left says. */
const server = <T,>(answer: T) => new Promise<T>((done) => setTimeout(done, readWait(), answer));

/* What the page needs of it, asked for as it opens. The line at the top runs meanwhile. */
function useServer<T>(answer: T): T | null {
    const [here, setHere] = useState<T | null>(null);
    useEffect(() => {
        let wanted = true;
        const done = startLoading();
        void server(answer).then((data) => {
            if (wanted) setHere(data);
            done();
        });
        return () => {
            wanted = false;
            done();
        };
    }, [answer]);
    return here;
}

/* What the grid before it said last. The event does not bubble; heard on its way down
   (true), so the grey grid and the real one in its place are both heard. */
function Said() {
    const line = useRef<HTMLParagraphElement>(null);
    const [text, setText] = useState("");
    useLayoutEffect(() => {
        const on = (e: Event) => {
            if (e.target !== line.current?.previousElementSibling) return;
            const { columns, cards } = (e as CustomEvent<{ columns: number; cards: number }>).detail;
            setText(`pg-masonry:layout — ${columns} column${columns === 1 ? "" : "s"}, ${cards} card${cards === 1 ? "" : "s"}`);
        };
        document.addEventListener("pg-masonry:layout", on, true);
        return () => document.removeEventListener("pg-masonry:layout", on, true);
    }, []);
    return (
        <p className="said" ref={line}>
            {text}
        </p>
    );
}

/* ---------- The cards ---------- */

/** A small picture: its JPEG, and AVIFs of it in several widths, for the browser to
    choose from. */
export type Small = { src: string; width: number; height: number; avif?: string };

/* The columns' widths: two on a phone, three from 48rem, four from 80rem; a lazy picture
   is measured by the browser itself, where it can ("auto"). */
const NARROW = "auto, (min-width: 80rem) 19rem, (min-width: 48rem) 33vw, 50vw";
const WIDE = "auto, (min-width: 80rem) 39rem, (min-width: 48rem) 66vw, 100vw";

/* In its box — the box holds the shape, and image's and skeleton's marks: grey, and a
   shine over it, until the file is there. */
function Picture({ small, alt, wide, children }: { small: Small; alt: string; wide?: boolean; children?: ReactNode }) {
    const img = <img data-pg-image="" src={small.src} width={small.width} height={small.height} alt={alt} loading="lazy" />;
    return (
        <div
            className="pg-imageGroup"
            style={{ aspectRatio: `${small.width} / ${small.height}` }}
            data-pg-image-frame=""
            data-pg-skeleton=""
        >
            {small.avif ? (
                <picture>
                    <source type="image/avif" srcSet={small.avif} sizes={wide ? WIDE : NARROW} />
                    {img}
                </picture>
            ) : (
                img
            )}
            {children}
        </div>
    );
}

/* 1 · The gallery: the pictures at their own shapes, the first one two columns wide, and
   among them two videos (one standing, a reel), YouTube, Vimeo and a map — one fancybox
   gallery in the page's order. */
export type Item = {
    href: string;
    /** The big picture in a lighter format, for a browser that knows it. */
    sources?: string;
    caption: string;
    /** The small picture's words, when not the caption. */
    alt?: string;
    open?: [number, number];
    small: Small;
    wide?: boolean;
    plays?: boolean;
    type?: "iframe";
};

/* A video's or a player's mark: the page's own, in the picture's box. */
const Play = () => (
    <span className="play" aria-hidden="true">
        <svg viewBox="0 0 512 512">
            <path fillRule="nonzero" d="M255.99 0c70.68 0 134.7 28.66 181.02 74.98C483.33 121.3 512 185.31 512 256c0 70.68-28.67 134.69-74.99 181.01C390.69 483.33 326.67 512 255.99 512S121.3 483.33 74.98 437.01C28.66 390.69 0 326.68 0 256c0-70.67 28.66-134.7 74.98-181.02C121.3 28.66 185.31 0 255.99 0zm77.4 269.81c13.75-8.88 13.7-18.77 0-26.63l-110.27-76.77c-11.19-7.04-22.89-2.9-22.58 11.72l.44 154.47c.96 15.86 10.02 20.21 23.37 12.87l109.04-75.66zm79.35-170.56c-40.1-40.1-95.54-64.92-156.75-64.92-61.21 0-116.63 24.82-156.74 64.92-40.1 40.11-64.92 95.54-64.92 156.75 0 61.22 24.82 116.64 64.92 156.74 40.11 40.11 95.53 64.93 156.74 64.93 61.21 0 116.65-24.82 156.75-64.93 40.11-40.1 64.93-95.52 64.93-156.74 0-61.22-24.82-116.64-64.93-156.75z" />
        </svg>
    </span>
);

/* data-pg-loading-progress="off": a link here opens a dialog, not a page. */
export function Gallery({ items }: { items: Item[] }) {
    return (
        <div className="gallery" data-pg-masonry="" data-pg-loading-progress="off">
            {items.map((item) => (
                <a
                    key={item.href}
                    className="tile"
                    data-pg-masonry-span={item.wide ? "2" : undefined}
                    href={item.href}
                    data-pg-fancybox-sources={item.sources}
                    data-pg-fancybox="gallery"
                    data-pg-fancybox-type={item.type}
                    data-pg-fancybox-caption={item.caption}
                    data-pg-fancybox-width={item.open?.[0]}
                    data-pg-fancybox-height={item.open?.[1]}
                >
                    <Picture small={item.small} alt={item.alt ?? item.caption} wide={item.wide}>
                        {item.plays ? <Play /> : null}
                    </Picture>
                </a>
            ))}
        </div>
    );
}

/* 2 · The shop, four ways: cascading — each card to the shortest column, or with order
   "row" left to right in the order written — or in rows, the cards of a row the same
   height or not. */
export type Product = { name: string; price: string; picture: Small; note?: string };
export type Way = "cascade" | "row" | "rows" | "stretch";

const wayOf = (way: Way) => ({
    "data-pg-masonry-order": way === "row" ? "row" : undefined,
    "data-pg-masonry-layout": way === "rows" || way === "stretch" ? "rows" : undefined,
    "data-pg-masonry-stretch": way === "stretch" ? "" : undefined,
});

export function Shop({ products, way = "cascade" }: { products: Product[]; way?: Way }) {
    return (
        <div className="shop" data-pg-masonry="" {...wayOf(way)}>
            {products.map(({ name, price, picture, note }, i) => (
                <article className="product" key={name}>
                    <Picture small={picture} alt="" />
                    <span className="number">{i + 1}</span>
                    <div className="words">
                        <h3>{name}</h3>
                        <p className="price">{price}</p>
                        {note && <p className="note">{note}</p>}
                    </div>
                </article>
            ))}
        </div>
    );
}

/* ---------- Before the data ---------- */

/* Grey cards in a grid of their own, by the same rules; the real one takes its place —
   another component, so a new grid: laid out at once, nothing fades or glides. The
   shapes are the pictures'. */
const SHAPES = ["16 / 9", "3 / 4", "9 / 16", "1 / 1", "16 / 9", "4 / 3", "2 / 3", "16 / 9", "16 / 9", "3 / 4", "1 / 1", "4 / 5", "16 / 9", "4 / 3", "2 / 3", "16 / 9", "16 / 9"];

export function GalleryWaiting() {
    return (
        <div className="gallery" data-pg-masonry="" aria-busy="true">
            {SHAPES.map((shape, i) => (
                <div className="tile" key={i} data-pg-masonry-span={i === 0 ? "2" : undefined}>
                    <div className="pg-imageGroup" style={{ aspectRatio: shape }} data-pg-skeleton="" />
                </div>
            ))}
        </div>
    );
}

/* lines: how many the name is likely to take on a narrow card, from 11rem and from
   16rem — example.css reads them. */
const CARDS: { shape: string; lines: [number, number, number]; note?: boolean }[] = [
    { shape: "4 / 5", lines: [2, 1, 1], note: true },
    { shape: "1 / 1", lines: [1, 1, 1] },
    { shape: "2 / 3", lines: [4, 3, 2], note: true },
    { shape: "8 / 9", lines: [1, 1, 1] },
    { shape: "1 / 1", lines: [1, 1, 1], note: true },
    { shape: "3 / 4", lines: [2, 1, 1] },
    { shape: "2 / 3", lines: [2, 1, 1] },
    { shape: "4 / 5", lines: [2, 1, 1] },
    { shape: "2 / 3", lines: [2, 2, 1], note: true },
    { shape: "1 / 1", lines: [2, 1, 1] },
];
const linesOf = ([s, m, l]: [number, number, number]) => ({ "--s": s, "--m": m, "--l": l }) as CSSProperties;

export function ShopWaiting({ way = "cascade" }: { way?: Way }) {
    return (
        <div className="shop" data-pg-masonry="" aria-busy="true" {...wayOf(way)}>
            {CARDS.map(({ shape, lines, note }, i) => (
                <div className="product" key={i}>
                    <div className="pg-imageGroup" style={{ aspectRatio: shape }} data-pg-skeleton="" />
                    <div className="words">
                        <div className="name" data-pg-skeleton="text" style={linesOf(lines)} />
                        <div className="price" data-pg-skeleton="text" />
                        {note && <div className="note" data-pg-skeleton="text" />}
                    </div>
                </div>
            ))}
        </div>
    );
}

/* 3 · The notes: React keeps the list — a card opens, comes, fades out, hides, the order
   changes — and the grid lays itself out after each. Out is data-pg-masonry-out, React's
   to set and take away; the hidden it leads to is the script's.

   A card added is grey until its words come, and then filled in place: the same key, so
   the same card — to the grid it has only changed size, if that. */
export type Words = { title: string; short: string; more: string };
type Note = { id: number; words: Words | null; fresh: boolean; out: boolean; hidden: boolean };

function NoteCard({ note }: { note: Note }) {
    const [open, setOpen] = useState(false);
    const { words } = note;
    return (
        <article
            className={note.fresh ? "note-card new" : "note-card"}
            data-pg-masonry-out={note.out ? "" : undefined}
            hidden={note.hidden}
            aria-busy={words ? undefined : true}
        >
            {words ? (
                <>
                    <h3>{words.title}</h3>
                    <p>{words.short}</p>
                    <p className="more" hidden={!open}>
                        {words.more}
                    </p>
                    <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
                        {open ? "Less" : "More"}
                    </button>
                </>
            ) : (
                <div className="waiting">
                    <div className="title" data-pg-skeleton="text" style={{ "--pg-skeleton-last": "7rem" } as CSSProperties} />
                    <div className="short" data-pg-skeleton="text" style={{ "--s": 2 } as CSSProperties} />
                    <div className="press" data-pg-skeleton="text" />
                </div>
            )}
        </article>
    );
}

export function Notes({ first }: { first: Words[] }) {
    const [notes, setNotes] = useState<Note[]>(() => first.map((words, id) => ({ id, words, fresh: false, out: false, hidden: false })));
    const add = async () => {
        const id = notes.length;
        setNotes((list) => [{ id, words: null, fresh: true, out: false, hidden: false }, ...list]);
        // Under 200ms, no line; it waits for the last one asked for.
        const done = startLoading({ delay: 200 });
        // The made-up server's: the ones the page came with, over again.
        const again = first[id % first.length];
        const words = await server({ ...again, title: `${again.title} · ${id + 1}` });
        setNotes((list) => list.map((n) => (n.id === id ? { ...n, words } : n)));
        done();
    };
    // Not one still on its way.
    const leave = (how: "out" | "hidden") =>
        setNotes((list) => {
            const shown = list.filter((n) => !n.hidden && !n.out && n.words);
            if (!shown.length) return list;
            const gone = shown[Math.floor(Math.random() * shown.length)].id;
            return list.map((n) => (n.id === gone ? { ...n, [how]: true } : n));
        });
    const show = () => setNotes((list) => list.map((n) => ({ ...n, out: false, hidden: false })));
    const shuffle = () =>
        setNotes((list) => {
            const next = [...list];
            for (let i = next.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [next[i], next[j]] = [next[j], next[i]];
            }
            return next;
        });
    return (
        <>
            <div className="row">
                <button type="button" onClick={add}>
                    Add a card
                </button>
                <button type="button" onClick={() => leave("out")}>
                    Fade one out
                </button>
                <button type="button" onClick={() => leave("hidden")}>
                    Hide one
                </button>
                <button type="button" onClick={show}>
                    Show all
                </button>
                <button type="button" onClick={shuffle}>
                    Shuffle
                </button>
            </div>
            <div className="notes" data-pg-masonry="">
                {notes.map((note) => (
                    <NoteCard key={note.id} note={note} />
                ))}
            </div>
            <Said />
        </>
    );
}

/* 4 · The columns from CSS — here the .sized rule: one on a phone, two from
   40rem, three from 64rem. With Tailwind, the same on the grid itself:
   className="[--pg-masonry-columns:1] sm:[--pg-masonry-columns:2] lg:[--pg-masonry-columns:3]" */
const BLOCKS = [9, 5, 12, 7, 10, 6];

export function Sized() {
    return (
        <>
            <div className="sized" data-pg-masonry="">
                {BLOCKS.map((rem, i) => (
                    <div className="block" key={i} style={{ height: `${rem}rem` }}>
                        {i + 1}
                    </div>
                ))}
            </div>
            <Said />
        </>
    );
}

/* ---------------------------------------------------------------------
 * The page. The switches are links to it, each keeping the others; it is
 * drawn as nothing is changed, and they are read once it is on screen.
 * ------------------------------------------------------------------- */

function useQuery(): URLSearchParams {
    const [query, setQuery] = useState(() => new URLSearchParams());
    useEffect(() => setQuery(new URLSearchParams(location.search)), []);
    return query;
}

const href = (next: URLSearchParams) => `?${next}`;

/* value "": the setting left out — its default. */
function Switch({ query, name, value, children }: { query: URLSearchParams; name: string; value: string; children: ReactNode }) {
    const next = new URLSearchParams(query);
    if (value === "") next.delete(name);
    else next.set(name, value);
    return (
        <a href={href(next)} aria-current={(query.get(name) ?? "") === value ? "true" : undefined}>
            {children}
        </a>
    );
}

export default function InPractice() {
    const query = useQuery();
    const data = useServer(ANSWER);
    const [way, setWay] = useState<Way>("cascade");

    // ?columns, ?gap: one rule for every grid, after each grid's own.
    const columns = Number(query.get("columns")) || 0;
    const gap = query.has("gap") ? `${Number(query.get("gap")) || 0}rem` : "";
    const chosen = [
        columns ? `--pg-masonry-columns: ${columns};` : "",
        gap ? `--pg-masonry-gap: ${gap}; --pg-masonry-row-gap: ${gap};` : "",
    ]
        .join(" ")
        .trim();

    return (
        <>
            {/* Demo only: how long the made-up server takes. */}
            <DemoWait />
            <LoadingLine />
            <PlusGuard />
            {query.get("lenis") !== "0" && <SmoothScroll />}
            {query.get("bar") !== "0" && <Bar />}
            {chosen && <style>{`[data-pg-masonry] { ${chosen} }`}</style>}

            {/* The skeleton: the page in .pg-bodyUp, the footer in .pg-bodyDown. What
                is fixed over the page stands outside it. */}
            <div className="pg-body">
                <main className="pg-bodyUp">
                    <header>
                        <h1>masonry</h1>
                        <p>Cards of any height in columns — cascading, filling the columns with no gaps the way Pinterest does, or in rows. The columns and the gaps are CSS's; the script only places the cards, and lays them out again by itself when one is added, hidden or changes size.</p>
                        <p>The gallery and the shop are fetched after the page: grey cards of the same shapes first, laid out by the same rules, so the real ones come in their places. Then each picture's box is grey until its own file is there.</p>
                        <div className="row">
                            <span>Columns</span>
                            <Switch query={query} name="columns" value="">As the screen says</Switch>
                            <Switch query={query} name="columns" value="2">2</Switch>
                            <Switch query={query} name="columns" value="3">3</Switch>
                            <Switch query={query} name="columns" value="5">5</Switch>
                        </div>
                        <div className="row">
                            <span>Gap</span>
                            <Switch query={query} name="gap" value="">1rem</Switch>
                            <Switch query={query} name="gap" value="0">None</Switch>
                            <Switch query={query} name="gap" value="2">2rem</Switch>
                        </div>
                        <div className="row">
                            <span>Smooth scroll</span>
                            <Switch query={query} name="lenis" value="">With Lenis</Switch>
                            <Switch query={query} name="lenis" value="0">Without Lenis</Switch>
                        </div>
                        <div className="row">
                            <span>Scrollbar</span>
                            <Switch query={query} name="bar" value="">Our scrollbar</Switch>
                            <Switch query={query} name="bar" value="0">The browser&apos;s</Switch>
                        </div>
                        <SchemeSwitch />
                    </header>

                    <section>
                        <h2>1 · A gallery</h2>
                        <p>Pictures at their own shapes; the first is two columns wide — <code>data-pg-masonry-span="2"</code>. On a screen of fewer columns it is never wider than the grid. Among them two videos — one standing, a reel —, YouTube, Vimeo and a map: one gallery, opened with <code>@plusguard/fancybox</code> in the page's order — the arrows go from a picture to the video, to the map. The play mark on the small pictures is the page's own.</p>
                        <p>Grey is a grid of its own, and the real one takes its place — a new grid is laid out at once, so nothing fades or glides. Cards swapped inside one grid would each fade in as new.</p>
                        {data ? <Gallery items={data.ITEMS} /> : <GalleryWaiting />}
                        <Said />
                    </section>

                    <section>
                        <h2>2 · A shop, four ways</h2>
                        <p>Cards of a picture, a name and a price — some with a line more. <strong>Cascading:</strong> each goes to the shortest column, which leaves the fewest gaps; <code>data-pg-masonry-order="row"</code> sends them left to right in the order they are written, a column each in turn. <strong>Rows:</strong> <code>data-pg-masonry-layout="rows"</code> — row by row, each row as tall as its tallest card, the next under it; <code>data-pg-masonry-stretch</code> makes the cards of a row as tall as each other. The numbers show the order; switch and they glide.</p>
                        <div className="row">
                            <span>Layout</span>
                            {(
                                [
                                    ["cascade", "Cascading"],
                                    ["row", "Cascading, left to right"],
                                    ["rows", "Rows"],
                                    ["stretch", "Rows, same height"],
                                ] as [Way, string][]
                            ).map(([value, label]) => (
                                <button key={value} type="button" aria-pressed={way === value} onClick={() => setWay(value)}>
                                    {label}
                                </button>
                            ))}
                        </div>
                        {data ? <Shop products={data.PRODUCTS} way={way} /> : <ShopWaiting way={way} />}
                        <Said />
                    </section>

                    <section>
                        <h2>3 · Cards that change</h2>
                        <p>A card that opens grows, and the ones under it glide down; a card added fades up into its place. A card with <code>data-pg-masonry-out</code> fades where it stands while the rest close up — take it away and the card comes back; a <code>hidden</code> one goes at once. Nothing is called: the grid sees it.</p>
                        <p><strong>Add a card</strong> asks the server: the card comes in grey, and is filled in place — the same card, so it does not come in twice; the rest glide only if its words are taller than the grey was.</p>
                        <Notes first={ANSWER.NOTES} />
                    </section>

                    <section>
                        <h2>4 · Columns from CSS</h2>
                        <p>How many columns is a CSS variable, <code>--pg-masonry-columns</code>, so a screen width, a class or a Tailwind utility sets it. Here one on a phone, two from 40rem, three from 64rem; the defaults are 2, 3 from 48rem and 4 from 80rem.</p>
                        <Sized />
                    </section>
                </main>
                <div className="pg-bodyDown">
                    <footer className="foot">@plusguard/masonry</footer>
                </div>
            </div>
        </>
    );
}

/* ---------- The example's own: the colour scheme, one for every example ---- */

function SchemeSwitch() {
    const [choice, setChoice] = useScheme();
    // Before the paint, not after it: no flash of the other one.
    useLayoutEffect(() => {
        const system = matchMedia("(prefers-color-scheme: dark)");
        const apply = () => {
            const dark = choice === "dark" || (choice === "system" && system.matches);
            document.documentElement.dataset.scheme = dark ? "dark" : "light";
        };
        apply();
        system.addEventListener("change", apply);
        return () => system.removeEventListener("change", apply);
    }, [choice]);
    return (
        <div className="scheme" role="group" aria-label="Colour scheme">
            {["system", "light", "dark"].map((c) => (
                <button key={c} type="button" aria-pressed={c === choice} onClick={() => setChoice(c)}>
                    {c[0].toUpperCase() + c.slice(1)}
                </button>
            ))}
        </div>
    );
}

function useScheme() {
    const value = useSyncExternalStore(
        listen,
        () => localStorage.getItem("pg-example-scheme") || "system",
        () => "system",
    );
    const set = (next: string) => {
        localStorage.setItem("pg-example-scheme", next);
        dispatchEvent(new Event("pg-example:kept"));
    };
    return [value, set] as const;
}
function listen(changed: () => void) {
    addEventListener("storage", changed);
    addEventListener("pg-example:kept", changed);
    return () => {
        removeEventListener("storage", changed);
        removeEventListener("pg-example:kept", changed);
    };
}
