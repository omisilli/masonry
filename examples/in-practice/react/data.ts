import type { Item, Product, Words } from "./Example";

/*
 * What the page's server sends. Made up: on a site, your own answer — or the HTML
 * itself, with no wait at all. The files are examples/static/media's, here in
 * public/media.
 */
export const ITEMS: Item[] = [
    { href: "media/gallery-1.jpg", sources: "media/gallery-1.avif", caption: "Trees in front of a glass hall", open: [1280, 720], small: { src: "media/gallery-1-small.jpg", width: 800, height: 450, avif: "media/gallery-1-small-360.avif 360w, media/gallery-1-small-560.avif 560w, media/gallery-1-small.avif 800w, media/gallery-1.avif 1280w" }, wide: true },
    { href: "media/gallery-2.jpg", sources: "media/gallery-2.avif", caption: "Light through a steel net, trees inside", open: [540, 720], small: { src: "media/gallery-2-small.jpg", width: 480, height: 640, avif: "media/gallery-2-small-360.avif 360w, media/gallery-2-small.avif 480w" } },
    { href: "media/kaleonu-3.mp4", caption: "A reel, standing — the browser's own player", alt: "A reel", small: { src: "media/kaleonu-3-poster.jpg", width: 540, height: 960, avif: "media/kaleonu-3-poster-360.avif 360w, media/kaleonu-3-poster.avif 540w" }, plays: true },
    { href: "media/gallery-3.jpg", sources: "media/gallery-3.avif", caption: "An atrium: escalators, floor over floor", open: [720, 720], small: { src: "media/gallery-3-small.jpg", width: 480, height: 480, avif: "media/gallery-3-small-360.avif 360w, media/gallery-3-small.avif 480w" } },
    { href: "media/video-1.mp4", caption: "A video — the browser's own player", alt: "A video", small: { src: "media/video-1-small.jpg", width: 640, height: 360, avif: "media/video-1-small-360.avif 360w, media/video-1-small.avif 640w" }, plays: true },
    { href: "media/gallery-4.jpg", sources: "media/gallery-4.avif", caption: "A tower open at its top, the city beyond", open: [960, 720], small: { src: "media/gallery-4-small.jpg", width: 800, height: 600, avif: "media/gallery-4-small-360.avif 360w, media/gallery-4-small-560.avif 560w, media/gallery-4-small.avif 800w" } },
    { href: "media/gallery-5.jpg", sources: "media/gallery-5.avif", caption: "A round reading room under a glass roof", open: [480, 720], small: { src: "media/gallery-5-small.jpg", width: 480, height: 720, avif: "media/gallery-5-small-360.avif 360w, media/gallery-5-small.avif 480w" } },
    { href: "media/gallery-6.jpg", sources: "media/gallery-6.avif", caption: "A wooden screen, and a passer-by", open: [1280, 720], small: { src: "media/gallery-6-small.jpg", width: 800, height: 450, avif: "media/gallery-6-small-360.avif 360w, media/gallery-6-small-560.avif 560w, media/gallery-6-small.avif 800w" } },
    { href: "https://www.youtube.com/watch?v=AC1cREPIw_o", caption: "YouTube", alt: "A YouTube video", small: { src: "https://i.ytimg.com/vi/AC1cREPIw_o/mqdefault.jpg", width: 320, height: 180 }, plays: true },
    { href: "media/gallery-7.jpg", sources: "media/gallery-7.avif", caption: "A glass roof, seen from below", open: [540, 720], small: { src: "media/gallery-7-small.jpg", width: 480, height: 640, avif: "media/gallery-7-small-360.avif 360w, media/gallery-7-small.avif 480w" } },
    { href: "media/gallery-8.jpg", sources: "media/gallery-8.avif", caption: "A curved hall of glass at dusk", open: [720, 720], small: { src: "media/gallery-8-small.jpg", width: 480, height: 480, avif: "media/gallery-8-small-360.avif 360w, media/gallery-8-small.avif 480w" } },
    { href: "media/gallery-9.jpg", sources: "media/gallery-9.avif", caption: "A long low roof over a garden", open: [576, 720], small: { src: "media/gallery-9-small.jpg", width: 480, height: 600, avif: "media/gallery-9-small-360.avif 360w, media/gallery-9-small.avif 480w" } },
    { href: "https://vimeo.com/76979871", caption: "Vimeo", alt: "A Vimeo video", small: { src: "https://i.vimeocdn.com/video/452001751_640.jpg", width: 640, height: 360 }, plays: true },
    { href: "media/gallery-10.jpg", sources: "media/gallery-10.avif", caption: "Tables between trees, from above", open: [960, 720], small: { src: "media/gallery-10-small.jpg", width: 800, height: 600, avif: "media/gallery-10-small-360.avif 360w, media/gallery-10-small-560.avif 560w, media/gallery-10-small.avif 800w" } },
    { href: "media/gallery-11.jpg", sources: "media/gallery-11.avif", caption: "A skylight in a wooden ceiling", open: [480, 720], small: { src: "media/gallery-11-small.jpg", width: 480, height: 720, avif: "media/gallery-11-small-360.avif 360w, media/gallery-11-small.avif 480w" } },
    { href: "media/gallery-12.jpg", sources: "media/gallery-12.avif", caption: "Domed halls lit by the water at night", open: [1280, 720], small: { src: "media/gallery-12-small.jpg", width: 800, height: 450, avif: "media/gallery-12-small-360.avif 360w, media/gallery-12-small-560.avif 560w, media/gallery-12-small.avif 800w" } },
    { href: "https://www.openstreetmap.org/export/embed.html?bbox=28.94%2C41.00%2C29.04%2C41.05&layer=mapnik", caption: "A page in a frame: a map of Istanbul", alt: "A map of Istanbul", small: { src: "media/map-small.jpg", width: 640, height: 360, avif: "media/map-small-360.avif 360w, media/map-small.avif 640w" }, type: "iframe" },
];

export const PRODUCTS: Product[] = [
    { name: "Invisible socks, black", price: "$9", picture: { src: "media/product-1.jpg", width: 480, height: 600, avif: "media/product-1-360.avif 360w, media/product-1.avif 480w" }, note: "New" },
    { name: "Knee-highs, tan", price: "$14", picture: { src: "media/product-2.jpg", width: 480, height: 480, avif: "media/product-2-360.avif 360w, media/product-2.avif 480w" } },
    { name: "Knee-highs, nude — sheer, 20 denier, with a soft cuff that stays up", price: "$16", picture: { src: "media/product-3.jpg", width: 480, height: 720, avif: "media/product-3-360.avif 360w, media/product-3.avif 480w" }, note: "Back in stock" },
    { name: "Ankle socks, tan", price: "$8", picture: { src: "media/product-4.jpg", width: 480, height: 540, avif: "media/product-4-360.avif 360w, media/product-4.avif 480w" } },
    { name: "Knee-highs, nude", price: "$14", picture: { src: "media/product-5.jpg", width: 480, height: 480, avif: "media/product-5-360.avif 360w, media/product-5.avif 480w" }, note: "3 for 2" },
    { name: "Tights, black, 40 denier", price: "$19", picture: { src: "media/product-6.jpg", width: 480, height: 640, avif: "media/product-6-360.avif 360w, media/product-6.avif 480w" } },
    { name: "Over-the-knee, nude", price: "$18", picture: { src: "media/product-7.jpg", width: 480, height: 720, avif: "media/product-7-360.avif 360w, media/product-7.avif 480w" } },
    { name: "Invisible socks, nude", price: "$9", picture: { src: "media/product-1.jpg", width: 480, height: 600, avif: "media/product-1-360.avif 360w, media/product-1.avif 480w" } },
    { name: "Knee-highs, black — ribbed", price: "$15", picture: { src: "media/product-3.jpg", width: 480, height: 720, avif: "media/product-3-360.avif 360w, media/product-3.avif 480w" }, note: "Only 2 left" },
    { name: "Ankle socks, white", price: "$8", picture: { src: "media/product-5.jpg", width: 480, height: 480, avif: "media/product-5-360.avif 360w, media/product-5.avif 480w" } },
];

/* These come with the page; a card added is one of them again. */
export const NOTES: Words[] = [
    { title: "Opening hours", short: "Every day from nine to six.", more: "On public holidays from ten to four; the first Monday of the month we are closed for stocktaking." },
    { title: "Delivery", short: "Free over $50.", more: "Orders before two leave the same day; the rest the next morning. A parcel goes with a number to follow it." },
    { title: "Returns", short: "Thirty days, no questions.", more: "Send it back in its box with the slip inside; the money is back on your card within five working days." },
    { title: "Sizes", short: "From 35 to 46.", more: "Between two sizes, take the larger one: the cuff is soft and the heel stays where it is." },
    { title: "Care", short: "Wash at 30°, inside out.", more: "No tumble dryer, no bleach; dried flat they keep their shape for years." },
    { title: "Gift wrap", short: "On request, free.", more: "Wrapped in paper with a card in your words; the price is left out of the parcel." },
];
