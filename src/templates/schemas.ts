import type { z } from "zod";
import { ADVENT_CALENDAR_LIVE, CELEBRATE_GIFTS_LIVE } from "./held";

/**
 * Each template's field schema on its own, for code that validates a gift without rendering it
 * (publishing, on the server). Loading the whole template for this — as `loadTemplate` does — made
 * the publish action reach every template's components, which put all of them, and three.js, in
 * the editor's first download. A schema file is plain Zod.
 *
 * Every slug in ./manifests needs an entry; tests/unit/templates.test.ts checks each one returns
 * the very schema its template uses.
 */
/** The three group gifts of December 2026: in the list below once they are live, by slug under `next dev` until then (./held). */
const celebrateSchemaLoaders: Record<string, () => Promise<{ fieldsSchema: z.ZodType }>> = {
  "wish-jar": () => import("./wish-jar/schema"),
  "candle-each": () => import("./candle-each/schema"),
  "signed-book": () => import("./signed-book/schema"),
};

const schemaLoaders: Record<string, () => Promise<{ fieldsSchema: z.ZodType }>> = {
  "the-letter": () => import("./the-letter/schema"),
  constellations: () => import("./constellations/schema"),
  "birthday-cinema": () => import("./birthday-cinema/schema"),
  "jar-of-reasons": () => import("./jar-of-reasons/schema"),
  "scratch-card": () => import("./scratch-card/schema"),
  "midnight-countdown": () => import("./midnight-countdown/schema"),
  "our-timeline": () => import("./our-timeline/schema"),
  vinyl: () => import("./vinyl/schema"),
  museum: () => import("./museum/schema"),
  "front-page": () => import("./front-page/schema"),
  "fortune-cookie": () => import("./fortune-cookie/schema"),
  "text-thread": () => import("./text-thread/schema"),
  arcade: () => import("./arcade/schema"),
  passport: () => import("./passport/schema"),
  bloom: () => import("./bloom/schema"),
  bouquet: () => import("./bouquet/schema"),
  kawaii: () => import("./kawaii/schema"),
  fireside: () => import("./fireside/schema"),
  "trick-or-treat": () => import("./trick-or-treat/schema"),
  scrapbook: () => import("./scrapbook/schema"),
  halfway: () => import("./halfway/schema"),
  garden: () => import("./garden/schema"),
  "snow-globe": () => import("./snow-globe/schema"),
  "recipe-box": () => import("./recipe-box/schema"),
  "cap-toss": () => import("./cap-toss/schema"),
  "paper-crane": () => import("./paper-crane/schema"),
  "the-toast": () => import("./the-toast/schema"),
  balloons: () => import("./balloons/schema"),
  "party-animals": () => import("./party-animals/schema"),
  "the-council": () => import("./the-council/schema"),
  "sticker-bomb": () => import("./sticker-bomb/schema"),
  coquette: () => import("./coquette/schema"),
  xoxo: () => import("./xoxo/schema"),
  "spooky-season": () => import("./spooky-season/schema"),
  "be-my-boo": () => import("./be-my-boo/schema"),
  "fall-for-you": () => import("./fall-for-you/schema"),
  "autumn-reel": () => import("./autumn-reel/schema"),
  "dark-romance": () => import("./dark-romance/schema"),
  "favorite-person": () => import("./favorite-person/schema"),
  "on-repeat": () => import("./on-repeat/schema"),
  evergreen: () => import("./evergreen/schema"),
  keepsake: () => import("./keepsake/schema"),
  "popup-card": () => import("./popup-card/schema"),
  sketchbook: () => import("./sketchbook/schema"),
  "pack-your-bags": () => import("./pack-your-bags/schema"),
  digicam: () => import("./digicam/schema"),
  "photo-booth": () => import("./photo-booth/schema"),
  picnic: () => import("./picnic/schema"),
  "music-box": () => import("./music-box/schema"),
  seance: () => import("./seance/schema"),
  "bat-swarm": () => import("./bat-swarm/schema"),
  cauldron: () => import("./cauldron/schema"),
  "jack-o-lantern": () => import("./jack-o-lantern/schema"),
  "haunted-house": () => import("./haunted-house/schema"),
  wishbone: () => import("./wishbone/schema"),
  "doodle-note": () => import("./doodle-note/schema"),
  "paper-moon": () => import("./paper-moon/schema"),
  "paper-hearts": () => import("./paper-hearts/schema"),
  "heart-popup": () => import("./heart-popup/schema"),
  "rose-dome": () => import("./rose-dome/schema"),
  "do-not-press": () => import("./do-not-press/schema"),
  "the-announcement": () => import("./the-announcement/schema"),
  "the-award": () => import("./the-award/schema"),
  "the-fine-print": () => import("./the-fine-print/schema"),
  fireflies: () => import("./fireflies/schema"),
  "the-last-piece": () => import("./the-last-piece/schema"),
  darkroom: () => import("./darkroom/schema"),
  "box-of-chocolates": () => import("./box-of-chocolates/schema"),
  "build-a-snowman": () => import("./build-a-snowman/schema"),
  "christmas-cracker": () => import("./christmas-cracker/schema"),
  "northern-lights": () => import("./northern-lights/schema"),
  "the-stocking": () => import("./the-stocking/schema"),
  "the-ornament": () => import("./the-ornament/schema"),
  "gingerbread-house": () => import("./gingerbread-house/schema"),
  "string-the-lights": () => import("./string-the-lights/schema"),
  "light-the-candles": () => import("./light-the-candles/schema"),
  "frosted-window": () => import("./frosted-window/schema"),
  unwrapped: () => import("./unwrapped/schema"),
  "nice-list": () => import("./nice-list/schema"),
  // held back until group cards are on sale: see ./held
  ...(ADVENT_CALENDAR_LIVE ? { "advent-calendar": () => import("./advent-calendar/schema") } : {}),
  ...(CELEBRATE_GIFTS_LIVE ? celebrateSchemaLoaders : {}),
};

export const SCHEMA_SLUGS = Object.keys(schemaLoaders);

/** Development only, and in no list: the reference template for group cards, and the Advent Calendar while it is held back (see DEV_MANIFESTS in ./manifests). */
const devSchemaLoaders: typeof schemaLoaders =
  process.env.NODE_ENV === "development"
    ? { "group-reference": () => import("./_group-reference/schema"), ...(ADVENT_CALENDAR_LIVE ? {} : { "advent-calendar": () => import("./advent-calendar/schema") }), ...(CELEBRATE_GIFTS_LIVE ? {} : celebrateSchemaLoaders) }
    : {};

export async function loadFieldsSchema(slug: string): Promise<z.ZodType | null> {
  // Own keys only: "constructor" is in every object, and it is not a template.
  const loader = Object.hasOwn(schemaLoaders, slug) ? schemaLoaders[slug] : Object.hasOwn(devSchemaLoaders, slug) ? devSchemaLoaders[slug] : undefined;
  if (!loader) return null;
  return (await loader()).fieldsSchema;
}
