"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import { initMasonry } from "@plusguard/masonry";
import { initFancybox } from "@plusguard/fancybox";
import "@plusguard/masonry/index.css";
import "@plusguard/fancybox/index.css";

/*
 * Mount once, high in the tree: every grid on the page — those rendered
 * later too — is watched from then on. Nothing to call when the cards
 * change: React adds, removes, hides or reorders them, and the grid sees it.
 */
export function MasonryInit() {
    useEffect(() => initMasonry(), []);
    return null;
}

/* The gallery's pictures open with @plusguard/fancybox. */
export function FancyboxInit() {
    useEffect(() => initFancybox(), []);
    return null;
}

/* What a grid said last — pg-masonry:layout. */
function Said({ grid }: { grid: RefObject<HTMLDivElement | null> }) {
    const [text, setText] = useState("");
    useEffect(() => {
        const el = grid.current;
        if (!el) return;
        const on = (e: Event) => {
            const { columns, cards } = (e as CustomEvent<{ columns: number; cards: number }>).detail;
            setText(`pg-masonry:layout — ${columns} column${columns === 1 ? "" : "s"}, ${cards} card${cards === 1 ? "" : "s"}`);
        };
        el.addEventListener("pg-masonry:layout", on);
        return () => el.removeEventListener("pg-masonry:layout", on);
    }, [grid]);
    return <p className="said">{text}</p>;
}

/* 1 · The gallery: the pictures at their own shapes, the first one two
   columns wide, and among them two videos (one standing, a reel), YouTube,
   Vimeo and a map — one
   fancybox gallery in the page's order. Each picture sits in its
   pg-imageGroup box, the shape on the box. */
type Item = {
    href: string;
    caption: string;
    /** The big picture as an AVIF, for a browser that knows it. */
    sources?: string;
    thumb: string;
    narrower?: number[];
    wide?: boolean;
    size: [number, number];
    open?: [number, number];
    play?: boolean;
    frame?: boolean;
    alt?: string;
};

/* A picture from media/: its JPEG, and AVIFs of it for the browser to choose
   from — of its own width (gallery-2-small.avif) and narrower ones
   (gallery-2-small-360.avif). wide: the big one too, for the card two columns
   wide. */
const photo = (n: number, caption: string, open: [number, number], size: [number, number], wide = false): Item => ({
    href: `gallery-${n}.jpg`,
    sources: `gallery-${n}.avif`,
    thumb: `gallery-${n}-small.jpg`,
    narrower: size[0] === 800 ? [360, 560] : [360],
    wide,
    caption,
    open,
    size,
});

const ITEMS: Item[] = [
    photo(1, "Trees in front of a glass hall", [1280, 720], [800, 450], true),
    photo(2, "Light through a steel net, trees inside", [540, 720], [480, 640]),
    { href: "kaleonu-3.mp4", thumb: "kaleonu-3-poster.jpg", narrower: [360], caption: "A reel, standing — the browser's own player", alt: "A reel", size: [540, 960], play: true },
    photo(3, "An atrium: escalators, floor over floor", [720, 720], [480, 480]),
    { href: "video-1.mp4", thumb: "video-1-small.jpg", narrower: [360], caption: "A video — the browser's own player", alt: "A video", size: [640, 360], play: true },
    photo(4, "A tower open at its top, the city beyond", [960, 720], [800, 600]),
    photo(5, "A round reading room under a glass roof", [480, 720], [480, 720]),
    photo(6, "A wooden screen, and a passer-by", [1280, 720], [800, 450]),
    { href: "https://www.youtube.com/watch?v=AC1cREPIw_o", thumb: "https://i.ytimg.com/vi/AC1cREPIw_o/mqdefault.jpg", caption: "YouTube", alt: "A YouTube video", size: [320, 180], play: true },
    photo(7, "A glass roof, seen from below", [540, 720], [480, 640]),
    photo(8, "A curved hall of glass at dusk", [720, 720], [480, 480]),
    photo(9, "A long low roof over a garden", [576, 720], [480, 600]),
    { href: "https://vimeo.com/76979871", thumb: "https://i.vimeocdn.com/video/452001751_640.jpg", caption: "Vimeo", alt: "A Vimeo video", size: [640, 360], play: true },
    photo(10, "Tables between trees, from above", [960, 720], [800, 600]),
    photo(11, "A skylight in a wooden ceiling", [480, 720], [480, 720]),
    photo(12, "Domed halls lit by the water at night", [1280, 720], [800, 450]),
    {
        href: "https://www.openstreetmap.org/export/embed.html?bbox=28.94%2C41.00%2C29.04%2C41.05&layer=mapnik",
        thumb: "map-small.jpg",
        narrower: [360],
        caption: "A page in a frame: a map of Istanbul",
        alt: "A map of Istanbul",
        size: [640, 360],
        frame: true,
    },
];

/* A picture in as many sizes as it has: the narrower AVIFs, then its own. The
   sizes are the columns': two on a phone, three from 48rem, four from 80rem. A
   lazy one is measured by the browser itself, where it can ("auto"). */
const NARROW = "(min-width: 80rem) 19rem, (min-width: 48rem) 33vw, 50vw";
const WIDE = "(min-width: 80rem) 39rem, (min-width: 48rem) 66vw, 100vw";

type PictureProps = { src: string; width: number; height: number; alt: string; narrower?: number[]; big?: string; lazy?: boolean };

function Picture({ src, width, height, alt, narrower, big, lazy = true }: PictureProps) {
    const img = <img src={src} width={width} height={height} alt={alt} loading={lazy ? "lazy" : undefined} />;
    if (!narrower) return img;
    const name = src.replace(".jpg", "");
    const files = [...narrower.map((w) => `${name}-${w}.avif ${w}w`), `${name}.avif ${width}w`];
    if (big) files.push(big);
    return (
        <picture>
            <source type="image/avif" srcSet={files.join(", ")} sizes={`${lazy ? "auto, " : ""}${big ? WIDE : NARROW}`} />
            {img}
        </picture>
    );
}

/* A video's or a player's mark: the page's own, in the picture's box. */
function Play() {
    return (
        <span className="play" aria-hidden="true">
            <svg viewBox="0 0 512 512">
                <path fillRule="nonzero" d="M255.99 0c70.68 0 134.7 28.66 181.02 74.98C483.33 121.3 512 185.31 512 256c0 70.68-28.67 134.69-74.99 181.01C390.69 483.33 326.67 512 255.99 512S121.3 483.33 74.98 437.01C28.66 390.69 0 326.68 0 256c0-70.67 28.66-134.7 74.98-181.02C121.3 28.66 185.31 0 255.99 0zm77.4 269.81c13.75-8.88 13.7-18.77 0-26.63l-110.27-76.77c-11.19-7.04-22.89-2.9-22.58 11.72l.44 154.47c.96 15.86 10.02 20.21 23.37 12.87l109.04-75.66zm79.35-170.56c-40.1-40.1-95.54-64.92-156.75-64.92-61.21 0-116.63 24.82-156.74 64.92-40.1 40.11-64.92 95.54-64.92 156.75 0 61.22 24.82 116.64 64.92 156.74 40.11 40.11 95.53 64.93 156.74 64.93 61.21 0 116.65-24.82 156.75-64.93 40.11-40.1 64.93-95.52 64.93-156.74 0-61.22-24.82-116.64-64.93-156.75z" />
            </svg>
        </span>
    );
}

export function Gallery({ media = "media" }: { media?: string }) {
    const grid = useRef<HTMLDivElement>(null);
    const at = (src: string) => (src.startsWith("https://") ? src : `${media}/${src}`);
    return (
        <>
            <div className="gallery" data-pg-masonry="" ref={grid}>
                {ITEMS.map((item, i) => (
                    <a
                        key={item.href}
                        className="tile"
                        data-pg-masonry-span={i === 0 ? "2" : undefined}
                        href={at(item.href)}
                        data-pg-fancybox-sources={item.sources && at(item.sources)}
                        data-pg-fancybox="gallery"
                        data-pg-fancybox-type={item.frame ? "iframe" : undefined}
                        data-pg-fancybox-caption={item.caption}
                        data-pg-fancybox-width={item.open?.[0]}
                        data-pg-fancybox-height={item.open?.[1]}
                    >
                        <div className="pg-imageGroup" style={{ aspectRatio: `${item.size[0]} / ${item.size[1]}` }}>
                            <Picture
                                src={at(item.thumb)}
                                width={item.size[0]}
                                height={item.size[1]}
                                alt={item.alt ?? item.caption}
                                narrower={item.narrower}
                                big={item.wide && item.sources ? `${at(item.sources)} ${item.open?.[0]}w` : undefined}
                                lazy={i >= 6}
                            />
                            {item.play && <Play />}
                        </div>
                    </a>
                ))}
            </div>
            <Said grid={grid} />
        </>
    );
}

/* 2 · The shop, four ways: cascading — each card to the shortest column, or
   with order "row" left to right in the order written — or in rows, the
   cards of a row the same height or not. */
const PRODUCTS: [name: string, price: string, picture: number, w: number, h: number, note?: string][] = [
    ["Invisible socks, black", "$9", 1, 480, 600, "New"],
    ["Knee-highs, tan", "$14", 2, 480, 480],
    ["Knee-highs, nude — sheer, 20 denier, with a soft cuff that stays up", "$16", 3, 480, 720, "Back in stock"],
    ["Ankle socks, tan", "$8", 4, 480, 540],
    ["Knee-highs, nude", "$14", 5, 480, 480, "3 for 2"],
    ["Tights, black, 40 denier", "$19", 6, 480, 640],
    ["Over-the-knee, nude", "$18", 7, 480, 720],
    ["Invisible socks, nude", "$9", 1, 480, 600],
    ["Knee-highs, black — ribbed", "$15", 3, 480, 720, "Only 2 left"],
    ["Ankle socks, white", "$8", 5, 480, 480],
];

export type Way = "cascade" | "row" | "rows" | "stretch";

export function Shop({ way = "cascade", media = "media" }: { way?: Way; media?: string }) {
    const grid = useRef<HTMLDivElement>(null);
    const rows = way === "rows" || way === "stretch";
    return (
        <>
            <div
                className="shop"
                data-pg-masonry=""
                data-pg-masonry-order={way === "row" ? "row" : undefined}
                data-pg-masonry-layout={rows ? "rows" : undefined}
                data-pg-masonry-stretch={way === "stretch" ? "" : undefined}
                ref={grid}
            >
                {PRODUCTS.map(([name, price, picture, w, h, note], i) => (
                    <article className="product" key={name}>
                        <div className="pg-imageGroup" style={{ aspectRatio: `${w} / ${h}` }}>
                            <Picture src={`${media}/product-${picture}.jpg`} width={w} height={h} alt="" narrower={[360]} />
                        </div>
                        <span className="number">{i + 1}</span>
                        <div className="words">
                            <h3>{name}</h3>
                            <p className="price">{price}</p>
                            {note && <p className="note">{note}</p>}
                        </div>
                    </article>
                ))}
            </div>
            <Said grid={grid} />
        </>
    );
}

/* 3 · The notes: React keeps the list — a card opens, comes, fades out,
   hides, the order changes — and the grid lays itself out after each. Out is
   data-pg-masonry-out, React's to set and take away; the hidden it leads to
   is the script's. */
const NOTES: [title: string, short: string, more: string][] = [
    ["Opening hours", "Every day from nine to six.", "On public holidays from ten to four; the first Monday of the month we are closed for stocktaking."],
    ["Delivery", "Free over $50.", "Orders before two leave the same day; the rest the next morning. A parcel goes with a number to follow it."],
    ["Returns", "Thirty days, no questions.", "Send it back in its box with the slip inside; the money is back on your card within five working days."],
    ["Sizes", "From 35 to 46.", "Between two sizes, take the larger one: the cuff is soft and the heel stays where it is."],
    ["Care", "Wash at 30°, inside out.", "No tumble dryer, no bleach; dried flat they keep their shape for years."],
    ["Gift wrap", "On request, free.", "Wrapped in paper with a card in your words; the price is left out of the parcel."],
];

type Note = { id: number; title: string; short: string; more: string; fresh: boolean; out: boolean; hidden: boolean };

function NoteCard({ note }: { note: Note }) {
    const [open, setOpen] = useState(false);
    return (
        <article
            className={note.fresh ? "note-card new" : "note-card"}
            data-pg-masonry-out={note.out ? "" : undefined}
            hidden={note.hidden}
        >
            <h3>{note.title}</h3>
            <p>{note.short}</p>
            <p className="more" hidden={!open}>
                {note.more}
            </p>
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
                {open ? "Less" : "More"}
            </button>
        </article>
    );
}

export function Notes() {
    const grid = useRef<HTMLDivElement>(null);
    const [notes, setNotes] = useState<Note[]>(() =>
        NOTES.map(([title, short, more], id) => ({ id, title, short, more, fresh: false, out: false, hidden: false })),
    );
    const add = () =>
        setNotes((list) => {
            const [title, short, more] = NOTES[list.length % NOTES.length];
            return [
                { id: list.length, title: `${title} · ${list.length + 1}`, short, more, fresh: true, out: false, hidden: false },
                ...list,
            ];
        });
    const leave = (how: "out" | "hidden") =>
        setNotes((list) => {
            const shown = list.filter((n) => !n.hidden && !n.out);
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
            <div className="notes" data-pg-masonry="" ref={grid}>
                {notes.map((note) => (
                    <NoteCard key={note.id} note={note} />
                ))}
            </div>
            <Said grid={grid} />
        </>
    );
}

/* 4 · The columns from CSS — here the .sized rule: one on a phone, two from
   40rem, three from 64rem. With Tailwind, the same on the grid itself:
   className="[--pg-masonry-columns:1] sm:[--pg-masonry-columns:2] lg:[--pg-masonry-columns:3]" */
const BLOCKS = [9, 5, 12, 7, 10, 6];

export function Sized() {
    const grid = useRef<HTMLDivElement>(null);
    return (
        <>
            <div className="sized" data-pg-masonry="" ref={grid}>
                {BLOCKS.map((rem, i) => (
                    <div className="block" key={i} style={{ height: `${rem}rem` }}>
                        {i + 1}
                    </div>
                ))}
            </div>
            <Said grid={grid} />
        </>
    );
}

/* Drawn as nothing is chosen — on the server too — and the address read once
   it is on screen: ?columns, ?gap, ?lenis. */
function useQuery(): URLSearchParams {
    const [query, setQuery] = useState(() => new URLSearchParams());
    useEffect(() => setQuery(new URLSearchParams(location.search)), []);
    return query;
}

const keep = (query: URLSearchParams) => query.toString().replace(/=(&|$)/g, "$1");

/* A switch's link: the page's other choices kept, its own set. */
function Switch({ query, name, value, children }: { query: URLSearchParams; name: string; value: string; children: ReactNode }) {
    const next = new URLSearchParams(query);
    if (value) next.set(name, name === "lenis" ? "" : value);
    else next.delete(name);
    const now = name === "lenis" ? (query.has("lenis") ? "on" : "") : (query.get(name) ?? "");
    return (
        <a href={`?${keep(next)}`} aria-current={now === value ? "true" : undefined}>
            {children}
        </a>
    );
}

export default function Example() {
    const query = useQuery();
    const [way, setWay] = useState<Way>("cascade");

    // ?columns, ?gap: one rule for every grid, after each grid's own — as
    // the static page's added style does.
    const columns = Number(query.get("columns")) || 0;
    const gap = query.has("gap") ? `${Number(query.get("gap")) || 0}rem` : "";
    const chosen = [
        columns ? `--pg-masonry-columns: ${columns};` : "",
        gap ? `--pg-masonry-gap: ${gap}; --pg-masonry-row-gap: ${gap};` : "",
    ].join(" ").trim();

    return (
        <>
            {query.has("lenis") && <ReactLenis root options={{ autoRaf: true }} />}
            <MasonryInit />
            <FancyboxInit />
            {chosen && <style>{`[data-pg-masonry] { ${chosen} }`}</style>}
            <div>
                <header>
                    <h1>masonry</h1>
                    <p>
                        Cards of any height in columns — cascading, filling the columns with no gaps the way Pinterest
                        does, or in rows. The columns and the gaps are CSS&apos;s; the script only places the cards, and
                        lays them out again by itself when one is added, hidden or changes size.
                    </p>
                    <div className="row">
                        <span>Columns</span>
                        <Switch query={query} name="columns" value="">
                            As the screen says
                        </Switch>
                        {["2", "3", "5"].map((n) => (
                            <Switch key={n} query={query} name="columns" value={n}>
                                {n}
                            </Switch>
                        ))}
                    </div>
                    <div className="row">
                        <span>Gap</span>
                        <Switch query={query} name="gap" value="">
                            1rem
                        </Switch>
                        <Switch query={query} name="gap" value="0">
                            None
                        </Switch>
                        <Switch query={query} name="gap" value="2">
                            2rem
                        </Switch>
                    </div>
                    <div className="row">
                        <span>Scroll</span>
                        <Switch query={query} name="lenis" value="">
                            The browser&apos;s own
                        </Switch>
                        <Switch query={query} name="lenis" value="on">
                            With Lenis
                        </Switch>
                    </div>
                    <SchemeSwitch />
                </header>

                <section>
                    <h2>1 · A gallery</h2>
                    <p>
                        Pictures at their own shapes; the first is two columns wide — <code>data-pg-masonry-span=&quot;2&quot;</code>. On a screen of fewer columns it is never wider than the grid. Among them two videos — one standing, a reel —, YouTube, Vimeo and a map: one gallery, opened with <code>@plusguard/fancybox</code> in the page&apos;s order — the arrows go from a picture to the video, to the map. The play mark on the small pictures is the page&apos;s own.
                    </p>
                    <Gallery />
                </section>

                <section>
                    <h2>2 · A shop, four ways</h2>
                    <p>
                        Cards of a picture, a name and a price — some with a line more. <strong>Cascading:</strong> each
                        goes to the shortest column, which leaves the fewest gaps;{" "}
                        <code>data-pg-masonry-order=&quot;row&quot;</code> sends them left to right in the order they are
                        written, a column each in turn. <strong>Rows:</strong>{" "}
                        <code>data-pg-masonry-layout=&quot;rows&quot;</code> — row by row, each row as tall as its tallest
                        card, the next under it; <code>data-pg-masonry-stretch</code> makes the cards of a row as tall as
                        each other. The numbers show the order; switch and they glide.
                    </p>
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
                    <Shop way={way} />
                </section>

                <section>
                    <h2>3 · Cards that change</h2>
                    <p>
                        A card that opens grows, and the ones under it glide down; a card added fades up into its place. A
                        card with <code>data-pg-masonry-out</code> fades where it stands while the rest close up — take it
                        away and the card comes back; a <code>hidden</code> one goes at once. Nothing is called: the grid
                        sees it.
                    </p>
                    <Notes />
                </section>

                <section>
                    <h2>4 · Columns from CSS</h2>
                    <p>
                        How many columns is a CSS variable, <code>--pg-masonry-columns</code>, so a screen width, a
                        class or a Tailwind utility sets it. Here one on a phone, two from 40rem, three from 64rem; the
                        defaults are 2, 3 from 48rem and 4 from 80rem.
                    </p>
                    <Sized />
                </section>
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
