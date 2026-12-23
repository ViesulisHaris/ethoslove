import type { TemplateModule } from "./types";

/**
 * Template code, lazily: each entry is its own chunk, loaded only when a template is rendered.
 *
 * Only for code that renders a template (the gift renderer, the editor). Anything that only
 * needs to know about templates — every page that lists them, the sitemap, checkout — imports
 * ./manifests instead: see the note there on what importing this file from a server component
 * costs. The manifest helpers are re-exported here so older imports keep working.
 */
export { TEMPLATE_MANIFESTS, TEMPLATE_SLUGS, getManifest, isTemplateSlug, listManifests } from "./manifests";
import { ADVENT_CALENDAR_LIVE, CELEBRATE_GIFTS_LIVE } from "./held";

/* eslint-disable @typescript-eslint/no-explicit-any */
/** The three group gifts of December 2026: in the list below once they are live, by slug under `next dev` until then (./held). */
const celebrateLoaders: Record<string, () => Promise<{ template: TemplateModule<any> }>> = {
  "wish-jar": () => import("./wish-jar"),
  "candle-each": () => import("./candle-each"),
  "signed-book": () => import("./signed-book"),
};

const loaders: Record<string, () => Promise<{ template: TemplateModule<any> }>> = {
  "the-letter": () => import("./the-letter"),
  constellations: () => import("./constellations"),
  "birthday-cinema": () => import("./birthday-cinema"),
  "jar-of-reasons": () => import("./jar-of-reasons"),
  "scratch-card": () => import("./scratch-card"),
  "midnight-countdown": () => import("./midnight-countdown"),
  "our-timeline": () => import("./our-timeline"),
  vinyl: () => import("./vinyl"),
  museum: () => import("./museum"),
  "front-page": () => import("./front-page"),
  "fortune-cookie": () => import("./fortune-cookie"),
  "text-thread": () => import("./text-thread"),
  arcade: () => import("./arcade"),
  passport: () => import("./passport"),
  bloom: () => import("./bloom"),
  bouquet: () => import("./bouquet"),
  kawaii: () => import("./kawaii"),
  fireside: () => import("./fireside"),
  "trick-or-treat": () => import("./trick-or-treat"),
  scrapbook: () => import("./scrapbook"),
  halfway: () => import("./halfway"),
  garden: () => import("./garden"),
  "snow-globe": () => import("./snow-globe"),
  "recipe-box": () => import("./recipe-box"),
  "cap-toss": () => import("./cap-toss"),
  "paper-crane": () => import("./paper-crane"),
  "the-toast": () => import("./the-toast"),
  balloons: () => import("./balloons"),
  "party-animals": () => import("./party-animals"),
  "the-council": () => import("./the-council"),
  "sticker-bomb": () => import("./sticker-bomb"),
  coquette: () => import("./coquette"),
  xoxo: () => import("./xoxo"),
  "spooky-season": () => import("./spooky-season"),
  "be-my-boo": () => import("./be-my-boo"),
  "fall-for-you": () => import("./fall-for-you"),
  "autumn-reel": () => import("./autumn-reel"),
  "dark-romance": () => import("./dark-romance"),
  "favorite-person": () => import("./favorite-person"),
  "on-repeat": () => import("./on-repeat"),
  evergreen: () => import("./evergreen"),
  keepsake: () => import("./keepsake"),
  "popup-card": () => import("./popup-card"),
  sketchbook: () => import("./sketchbook"),
  "pack-your-bags": () => import("./pack-your-bags"),
  digicam: () => import("./digicam"),
  "photo-booth": () => import("./photo-booth"),
  picnic: () => import("./picnic"),
  "music-box": () => import("./music-box"),
  seance: () => import("./seance"),
  "bat-swarm": () => import("./bat-swarm"),
  cauldron: () => import("./cauldron"),
  "jack-o-lantern": () => import("./jack-o-lantern"),
  "haunted-house": () => import("./haunted-house"),
  wishbone: () => import("./wishbone"),
  "doodle-note": () => import("./doodle-note"),
  "paper-moon": () => import("./paper-moon"),
  "paper-hearts": () => import("./paper-hearts"),
  "heart-popup": () => import("./heart-popup"),
  "rose-dome": () => import("./rose-dome"),
  "do-not-press": () => import("./do-not-press"),
  "the-announcement": () => import("./the-announcement"),
  "the-award": () => import("./the-award"),
  "the-fine-print": () => import("./the-fine-print"),
  fireflies: () => import("./fireflies"),
  "the-last-piece": () => import("./the-last-piece"),
  darkroom: () => import("./darkroom"),
  "box-of-chocolates": () => import("./box-of-chocolates"),
  "build-a-snowman": () => import("./build-a-snowman"),
  "christmas-cracker": () => import("./christmas-cracker"),
  "northern-lights": () => import("./northern-lights"),
  "the-stocking": () => import("./the-stocking"),
  "the-ornament": () => import("./the-ornament"),
  "gingerbread-house": () => import("./gingerbread-house"),
  "string-the-lights": () => import("./string-the-lights"),
  "light-the-candles": () => import("./light-the-candles"),
  "frosted-window": () => import("./frosted-window"),
  unwrapped: () => import("./unwrapped"),
  "nice-list": () => import("./nice-list"),
  // held back until group cards are on sale: see ./held
  ...(ADVENT_CALENDAR_LIVE ? { "advent-calendar": () => import("./advent-calendar") } : {}),
  ...(CELEBRATE_GIFTS_LIVE ? celebrateLoaders : {}),
};
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Development only, and in no list: the reference template for group cards, and the Advent Calendar while it is held back (see DEV_MANIFESTS in ./manifests). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const devLoaders: Record<string, () => Promise<{ template: TemplateModule<any> }>> =
  process.env.NODE_ENV === "development"
    ? { "group-reference": () => import("./_group-reference"), ...(ADVENT_CALENDAR_LIVE ? {} : { "advent-calendar": () => import("./advent-calendar") }), ...(CELEBRATE_GIFTS_LIVE ? {} : celebrateLoaders) }
    : {};

/** Every slug with a loader; tests/unit/templates.test.ts checks it against ./manifests. */
export const LOADER_SLUGS = Object.keys(loaders);

/** Every template this tab has loaded, so a renderer can draw one at once instead of waiting a turn. */
const loaded = new Map<string, TemplateModule>();

export async function loadTemplate(slug: string): Promise<TemplateModule | null> {
  const loader = loaders[slug] ?? (Object.hasOwn(devLoaders, slug) ? devLoaders[slug] : undefined);
  if (!loader) return null;
  const mod = await loader();
  const template = mod.template as TemplateModule;
  loaded.set(slug, template);
  return template;
}

/** The template's code if this tab has loaded it already (the editor always has); null if not. */
export function loadedTemplate(slug: string): TemplateModule | null {
  return loaded.get(slug) ?? null;
}
