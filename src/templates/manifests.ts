import type { Occasion } from "@/config/occasions";
import type { TemplateManifest, TemplateTier } from "./types";
import { manifest as theLetter } from "./the-letter/manifest";
import { manifest as constellations } from "./constellations/manifest";
import { manifest as birthdayCinema } from "./birthday-cinema/manifest";
import { manifest as jarOfReasons } from "./jar-of-reasons/manifest";
import { manifest as scratchCard } from "./scratch-card/manifest";
import { manifest as midnightCountdown } from "./midnight-countdown/manifest";
import { manifest as ourTimeline } from "./our-timeline/manifest";
import { manifest as vinyl } from "./vinyl/manifest";
import { manifest as museum } from "./museum/manifest";
import { manifest as frontPage } from "./front-page/manifest";
import { manifest as fortuneCookie } from "./fortune-cookie/manifest";
import { manifest as textThread } from "./text-thread/manifest";
import { manifest as arcade } from "./arcade/manifest";
import { manifest as passport } from "./passport/manifest";
import { manifest as bloom } from "./bloom/manifest";
import { manifest as bouquet } from "./bouquet/manifest";
import { manifest as kawaii } from "./kawaii/manifest";
import { manifest as fireside } from "./fireside/manifest";
import { manifest as trickOrTreat } from "./trick-or-treat/manifest";
import { manifest as scrapbook } from "./scrapbook/manifest";
import { manifest as halfway } from "./halfway/manifest";
import { manifest as garden } from "./garden/manifest";
import { manifest as snowGlobe } from "./snow-globe/manifest";
import { manifest as recipeBox } from "./recipe-box/manifest";
import { manifest as capToss } from "./cap-toss/manifest";
import { manifest as paperCrane } from "./paper-crane/manifest";
import { manifest as theToast } from "./the-toast/manifest";
import { manifest as balloons } from "./balloons/manifest";
import { manifest as partyAnimals } from "./party-animals/manifest";
import { manifest as theCouncil } from "./the-council/manifest";
import { manifest as stickerBomb } from "./sticker-bomb/manifest";
import { manifest as coquette } from "./coquette/manifest";
import { manifest as xoxo } from "./xoxo/manifest";
import { manifest as spookySeason } from "./spooky-season/manifest";
import { manifest as beMyBoo } from "./be-my-boo/manifest";
import { manifest as fallForYou } from "./fall-for-you/manifest";
import { manifest as autumnReel } from "./autumn-reel/manifest";
import { manifest as darkRomance } from "./dark-romance/manifest";
import { manifest as favoritePerson } from "./favorite-person/manifest";
import { manifest as onRepeat } from "./on-repeat/manifest";
import { manifest as evergreen } from "./evergreen/manifest";
import { manifest as keepsake } from "./keepsake/manifest";
import { manifest as popupCard } from "./popup-card/manifest";
import { manifest as sketchbook } from "./sketchbook/manifest";
import { manifest as packYourBags } from "./pack-your-bags/manifest";
import { manifest as digicam } from "./digicam/manifest";
import { manifest as photoBooth } from "./photo-booth/manifest";
import { manifest as picnic } from "./picnic/manifest";
import { manifest as musicBox } from "./music-box/manifest";
import { manifest as hauntedHouse } from "./haunted-house/manifest";
import { manifest as jackOLantern } from "./jack-o-lantern/manifest";
import { manifest as cauldron } from "./cauldron/manifest";
import { manifest as batSwarm } from "./bat-swarm/manifest";
import { manifest as seance } from "./seance/manifest";
import { manifest as wishbone } from "./wishbone/manifest";
import { manifest as doodleNote } from "./doodle-note/manifest";
import { manifest as paperMoon } from "./paper-moon/manifest";
import { manifest as paperHearts } from "./paper-hearts/manifest";
import { manifest as heartPopup } from "./heart-popup/manifest";
import { manifest as roseDome } from "./rose-dome/manifest";
import { manifest as doNotPress } from "./do-not-press/manifest";
import { manifest as theAnnouncement } from "./the-announcement/manifest";
import { manifest as theOrnament } from "./the-ornament/manifest";
import { manifest as christmasCracker } from "./christmas-cracker/manifest";
import { manifest as theStocking } from "./the-stocking/manifest";
import { manifest as buildASnowman } from "./build-a-snowman/manifest";
import { manifest as northernLights } from "./northern-lights/manifest";
import { manifest as theFinePrint } from "./the-fine-print/manifest";
import { manifest as boxOfChocolates } from "./box-of-chocolates/manifest";
import { manifest as darkroom } from "./darkroom/manifest";
import { manifest as theLastPiece } from "./the-last-piece/manifest";
import { manifest as fireflies } from "./fireflies/manifest";
import { manifest as theAward } from "./the-award/manifest";
import { manifest as gingerbreadHouse } from "./gingerbread-house/manifest";
import { manifest as stringTheLights } from "./string-the-lights/manifest";
import { manifest as lightTheCandles } from "./light-the-candles/manifest";
import { manifest as frostedWindow } from "./frosted-window/manifest";
import { manifest as unwrapped } from "./unwrapped/manifest";
import { manifest as niceList } from "./nice-list/manifest";
import { manifest as adventCalendar } from "./advent-calendar/manifest";
import { manifest as wishJar } from "./wish-jar/manifest";
import { manifest as candleEach } from "./candle-each/manifest";
import { manifest as signedBook } from "./signed-book/manifest";
import { manifest as groupReference } from "./_group-reference/manifest";
import { ADVENT_CALENDAR_LIVE, CELEBRATE_GIFTS_LIVE } from "./held";

/** The three group gifts of December 2026, held together (./held). */
const CELEBRATE_MANIFESTS: readonly TemplateManifest[] = [wishJar, candleEach, signedBook];

/**
 * What a template is — its names, occasions, tier, poster — and nothing it runs.
 *
 * Kept apart from the loaders in ./registry on purpose. A server component that imported the
 * registry, only to list manifests, reached its `import("./bloom")`-style loaders too, and the
 * bundler counts every client component those reach as part of that route. So every page that
 * listed templates shipped all 27 templates' code up front, three.js included — 874 KB of script
 * on the homepage, pricing and the gallery, for gifts nobody had opened. Import from here unless
 * you are about to render a template.
 */
export const TEMPLATE_MANIFESTS: readonly TemplateManifest[] = [theLetter, constellations, birthdayCinema, jarOfReasons, scratchCard, midnightCountdown, ourTimeline, vinyl, museum, frontPage, fortuneCookie, textThread, arcade, passport, bloom, bouquet, kawaii, fireside, trickOrTreat, scrapbook, halfway, garden, snowGlobe, recipeBox, capToss, paperCrane, theToast, balloons, popupCard, sketchbook, partyAnimals, theCouncil, stickerBomb, coquette, xoxo, keepsake, packYourBags, digicam, photoBooth, picnic, musicBox, spookySeason, darkRomance, favoritePerson, onRepeat, evergreen, beMyBoo, fallForYou, autumnReel, seance, batSwarm, cauldron, jackOLantern, hauntedHouse, niceList, unwrapped, wishbone, frostedWindow, lightTheCandles, stringTheLights, gingerbreadHouse, doodleNote, paperMoon, paperHearts, heartPopup, roseDome, doNotPress, theAnnouncement, theAward, theOrnament, theStocking, northernLights, christmasCracker, buildASnowman, boxOfChocolates, darkroom, theLastPiece, fireflies, theFinePrint, ...(ADVENT_CALENDAR_LIVE ? [adventCalendar] : []), ...(CELEBRATE_GIFTS_LIVE ? CELEBRATE_MANIFESTS : [])];

export const TEMPLATE_SLUGS = TEMPLATE_MANIFESTS.map((m) => m.slug);

/**
 * Templates that exist for development only. One so far: the reference template for group cards
 * (./_group-reference), which proves the engine before a gallery template takes contributions.
 * It is in none of the lists (TEMPLATE_MANIFESTS and TEMPLATE_SLUGS here, LOADER_SLUGS in ./registry,
 * SCHEMA_SLUGS in ./schemas), so the gallery, the sitemap, the app's catalogue, the llms brief and
 * checkout never see it: `isTemplateSlug` is false for it, and checkout refuses a slug that isn't
 * one. Only the three lookups by slug (getManifest, loadTemplate, loadFieldsSchema) find it, and
 * only under `next dev`. NODE_ENV is inlined at build, so in production this list is empty; under
 * vitest it is "test", and the unit tests import the template's files directly.
 *
 * And one more while it is held back: the Advent Calendar, until ADVENT_CALENDAR_LIVE (./held) puts
 * it in the lists above. The same for the three group gifts of December 2026 and CELEBRATE_GIFTS_LIVE.
 */
const DEV_MANIFESTS: readonly TemplateManifest[] =
  process.env.NODE_ENV === "development" ? [groupReference, ...(ADVENT_CALENDAR_LIVE ? [] : [adventCalendar]), ...(CELEBRATE_GIFTS_LIVE ? [] : CELEBRATE_MANIFESTS)] : [];

export function isTemplateSlug(slug: string): boolean {
  return TEMPLATE_SLUGS.includes(slug);
}

export function getManifest(slug: string): TemplateManifest | null {
  return TEMPLATE_MANIFESTS.find((m) => m.slug === slug) ?? DEV_MANIFESTS.find((m) => m.slug === slug) ?? null;
}

/**
 * A manifest lists its occasions most-central-first, so a template's position in that list is
 * how well it fits. Filtering by occasion therefore ranks by fit — the templates built for the
 * occasion lead, the ones that merely suit it follow — and falls back to `sortOrder` within a
 * rank. Unfiltered, the gallery keeps its curated `sortOrder`.
 */
export function listManifests(filter: { occasion?: Occasion; tier?: TemplateTier } = {}) {
  const { occasion } = filter;
  return TEMPLATE_MANIFESTS.filter(
    (m) => (!occasion || m.occasions.includes(occasion)) && (!filter.tier || m.tier === filter.tier),
  ).sort((a, b) =>
    occasion
      ? a.occasions.indexOf(occasion) - b.occasions.indexOf(occasion) || a.sortOrder - b.sortOrder
      : a.sortOrder - b.sortOrder,
  );
}

/** No words. */
const BLANK = { en: "", es: "" } as const;

/**
 * Manifests as a page of cards hands them to the browser: without the paragraph that describes each
 * gift, which no card shows (its own page does). Sixty-one of them rode in every gallery's and the
 * front page's data, fetched again with each move to the gallery.
 */
export function forCards(manifests: TemplateManifest[]): TemplateManifest[] {
  return manifests.map((m) => ({ ...m, description: BLANK }));
}
