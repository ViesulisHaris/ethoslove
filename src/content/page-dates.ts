import { ABOUT_PATH, ABOUT_UPDATED } from "@/content/about";
import { ECARD_PAGES } from "@/content/ecards";
import { COPYRIGHT_UPDATED, LEGAL_UPDATED, PRIVACY_UPDATED, TERMS_UPDATED } from "@/content/legal";
import { PRESS_PATH } from "@/content/press";
import { PT_LETTER_PATH, PT_LETTER_UPDATED } from "@/content/pt-letter";
import { ADVENT_CALENDAR_LIVE, CELEBRATE_GIFTS_LIVE } from "@/templates/held";
import { pressUpdated } from "@/lib/press/shown";
import { WRITTEN_CITY_KIND_PAIRS } from "@/lib/cities/kind-copy";

/**
 * When each page's own words last changed, for the sitemap's <lastmod>. Search engines believe
 * lastmod only while it proves true. Until 9 Nov 2026 the sitemap gave 276 of its 340 pages the
 * build time, so every deploy said they had all just changed, and Google stopped trusting our
 * dates (blog posts' real ones too): it had not recrawled the Spanish template pages since 12 Sep.
 *
 * So a date moves only when what the page says moves: its copy, title, questions, links or a
 * price on it. Never for a redeploy, a style change or a fix somewhere else. When you change what
 * a page says, set its date here; one date covers both languages. "/x/*" dates every page under
 * /x that has none of its own. A page without a date sends none, which is honest too. Blog posts
 * carry their own dates (content/blog).
 */
/**
 * The day the growth build's "pages" area last changed what its pages say: the six gift pages by
 * kind, /digital-cards, the eight new idea lists, and the links /gifts, the /gifts/for-* pages,
 * birthday and anniversary gained. None of it is live yet, so this is a date on a branch (22 Nov:
 * the pages were laid out again with far fewer words on show, new titles for three of them, and
 * every occasion's ideas as cards; 23 Nov: a page by kind names the price of the gift in its
 * phone, the price list runs from the least to the most, and the Spanish Christmas letter's title
 * changed). The day it ships, set this one line to that day.
 */
const GROWTH_PAGES_DAY = "2026-11-26";

/**
 * The day the growth build's "gifts2" area last changed what its pages say: the 24 anniversary
 * gifts by month (/gifts/<n>-month-anniversary), five more gift pages by kind, every /gifts page
 * gaining those neighbours in its last section, and the occasion pages, /gifts and the front page
 * folded to 300 words on show. NOT LIVE YET: set it to the day it ships.
 */
export const GIFTS2_DAY = "2026-11-26";

/**
 * The day the gift finder goes live, and with it Gifts first in the rooms and the links to the
 * finder. NOT LIVE YET: this is the day the work was finished. Set it to the day it ships; every
 * page it changed reads its date from here. The template pages take GUIDES_LIVE below: who each
 * suits now sits in the redesigned page's closed block, and ships with that page.
 */
export const FINDER_LIVE = "2026-11-26";

/**
 * The day the template guides of the growth build go live (content/template-guides.ts): sixteen
 * template pages gain what people make with them, lines to borrow and their own questions, and the
 * bouquet page's Mother's Day line changes. With them goes every template's page as redesigned on
 * 21 Nov 2026 (far fewer words on show, new lines beside each section, the steps written out only
 * in a closed block), so every template page takes this date. They are not live yet, and a date
 * that runs ahead of the page is the kind search engines stop believing: whoever ships them sets
 * this to that day. It is the one line to set: tests/unit/crawl.test.ts reads it from here.
 */
export const GUIDES_LIVE = "2026-11-26";

/**
 * The day the redrawn gallery goes live: the gallery and every occasion's page show the same new
 * cards (a gift's name, a line written for the card, its price, one link to its page and one to
 * the editor, where each card had a longer line, a price and "Try the live demo"), and the row of
 * occasions over them. Every page that draws the gallery takes this date, the seven occasions with
 * a date of their own included. NOT LIVE YET: this is the day the work was finished. Whoever ships
 * it sets this to that day (tests/unit/crawl.test.ts reads it from here).
 */
export const GALLERY_LIVE = "2026-11-26";

/**
 * The day the dates work of the growth build goes live: the planner on /dates and on every city's
 * page, the pages by kind, the new cities. NOT LIVE YET: this is the day the work was finished. Set it
 * to the day it ships (a date ahead of the page is the kind search engines stop believing).
 */
export const DATES_LIVE = "2026-11-26";

/**
 * The day the games of the growth build go live: today's question, the games' new end screen, how
 * to play and the questions on every game's page, the hub's three tiers, and the new games; then
 * (25 November) the searched addresses, the weekly challenge and the closed question lists.
 * NOT LIVE YET: set it to the day they ship. Every games page reads its date from here.
 */
export const GAMES_LIVE = "2026-11-26";

/**
 * The day the rooms of the growth build go live: the trips room's title and its matcher, each trip's
 * title and links, long distance's ways on and games, and the halfway finder's own page. NOT LIVE
 * YET: this is the day the work was finished. Whoever ships it sets this to that day.
 */
export const ROOMS_LIVE = "2026-11-26";

/**
 * The day the trips room's second pass goes live: /trips, every trip's page and /long-distance cut
 * to 300 words, a trip's day costs in the visitor's currency and its places to stay, and the pages
 * by where you leave from and by kind of trip. NOT LIVE YET: this is the day the work was finished.
 * Whoever ships it sets this to that day.
 */
export const TRIPS2_LIVE = "2026-11-26";

/**
 * Ethos in numbers is dated only once it is on (a date for a page that is in no sitemap fails
 * crawl.test.ts): the later of the day its words changed and the day its figures were counted.
 */
const PRESS_DATED = pressUpdated();

export const PAGE_UPDATED: Readonly<Record<string, string>> = {
  // Prices went local on 25 Oct: every page showing one changed that day for US visitors and Googlebot.
  // 13 Nov: titles, descriptions and copy aimed at what people search (docs/marketing/KEYWORDS.md).
  // With the finder: Gifts lead the rooms, and the front page, /gifts and the gallery link to it.
  "/": GIFTS2_DAY,
  // The gift pages by kind (content/gift-guides.ts) and /digital-cards are new, and /gifts and every
  // /gifts/for-* page gained their links.
  "/gifts": GIFTS2_DAY,
  "/gifts/*": GIFTS2_DAY,
  "/gifts/finder": FINDER_LIVE,
  "/digital-cards": GROWTH_PAGES_DAY,
  // With the finder the gallery links to it; then the gallery itself was redrawn.
  "/templates": GALLERY_LIVE,
  "/templates/*": GUIDES_LIVE,
  // The two free templates, then the three pages that had a guide before the growth build (13 Nov).
  "/templates/the-letter": GUIDES_LIVE,
  "/templates/constellations": GUIDES_LIVE,
  "/templates/scratch-card": GUIDES_LIVE,
  "/templates/bouquet": GUIDES_LIVE,
  "/templates/fortune-cookie": GUIDES_LIVE,
  // A template launched after "/templates/*" was set needs its own date (crawl.test.ts checks).
  "/templates/nice-list": GUIDES_LIVE,
  "/templates/unwrapped": GUIDES_LIVE,
  "/templates/wishbone": GUIDES_LIVE,
  // The second holiday batch went live on the night of 15 Nov (UTC); their words last changed with their guides.
  "/templates/frosted-window": GUIDES_LIVE,
  "/templates/gingerbread-house": GUIDES_LIVE,
  "/templates/light-the-candles": GUIDES_LIVE,
  "/templates/string-the-lights": GUIDES_LIVE,
  // Added 6 Dec 2026. No template page may be dated apart from GUIDES_LIVE (crawl.test.ts), so it takes that date.
  "/templates/the-ornament": GUIDES_LIVE,
  "/templates/the-stocking": GUIDES_LIVE,
  "/templates/northern-lights": GUIDES_LIVE,
  "/templates/christmas-cracker": GUIDES_LIVE,
  "/templates/build-a-snowman": GUIDES_LIVE,
  "/templates/box-of-chocolates": GUIDES_LIVE,
  "/templates/darkroom": GUIDES_LIVE,
  "/templates/the-last-piece": GUIDES_LIVE,
  "/templates/fireflies": GUIDES_LIVE,
  "/templates/the-fine-print": GUIDES_LIVE,
  "/templates/rose-dome": GUIDES_LIVE,
  "/templates/the-announcement": GUIDES_LIVE,
  "/templates/do-not-press": GUIDES_LIVE,
  "/templates/the-award": GUIDES_LIVE,
  "/templates/doodle-note": GUIDES_LIVE,
  "/templates/paper-hearts": GUIDES_LIVE,
  "/templates/paper-moon": GUIDES_LIVE,
  "/templates/heart-popup": GUIDES_LIVE,
  // The other nine templates with a guide. The eight above that already had a date moved to GUIDES_LIVE too.
  "/templates/birthday-cinema": GUIDES_LIVE,
  "/templates/xoxo": GUIDES_LIVE,
  "/templates/the-council": GUIDES_LIVE,
  "/templates/bloom": GUIDES_LIVE,
  "/templates/halfway": GUIDES_LIVE,
  "/templates/snow-globe": GUIDES_LIVE,
  "/templates/jar-of-reasons": GUIDES_LIVE,
  "/templates/our-timeline": GUIDES_LIVE,
  "/templates/scrapbook": GUIDES_LIVE,
  // The Advent Calendar's page exists from the day its template is put in the gallery (src/templates/held.ts).
  // It goes on in the release that brings the redesigned template pages, so its date is theirs: no
  // template page may be dated apart from GUIDES_LIVE (tests/unit/crawl.test.ts). If it is switched on
  // in a later deploy, give it that day here and add it to that test's list of pages with their own date.
  ...(ADVENT_CALENDAR_LIVE ? { "/templates/advent-calendar": GUIDES_LIVE } : {}),
  // The three group gifts of December 2026 (held.ts, CELEBRATE_GIFTS_LIVE). The same rule as the calendar's: no template
  // page may be dated apart from GUIDES_LIVE (tests/unit/crawl.test.ts).
  ...(CELEBRATE_GIFTS_LIVE ? { "/templates/wish-jar": GUIDES_LIVE, "/templates/candle-each": GUIDES_LIVE, "/templates/signed-book": GUIDES_LIVE } : {}),
  // The group cards' own page (content/group-cards.ts), new with its tile in the row of occasions.
  ...(CELEBRATE_GIFTS_LIVE ? { "/group-cards": "2026-12-07" } : {}),
  // Every occasion's page draws the gallery's cards and its row of occasions, so all of them changed
  // with it. (Seven had a later date of their own than the rest, 9 to 13 Nov; the gallery's is later still.)
  // Since the growth build's gifts2 area (GIFTS2_DAY) every occasion shows four gifts and folds the rest, the
  // intro and the questions past the fourth, so every one of them changed that day.
  "/occasions/*": GIFTS2_DAY,
  // Eight occasions gained their idea lists (content/occasion-ideas.ts), and birthday and
  // anniversary a row of links to the gift pages by kind.
  "/occasions/birthday": GIFTS2_DAY,
  "/occasions/anniversary": GIFTS2_DAY,
  // Their twelve ideas are cards since 22 Nov, each a title and one line where there was a paragraph.
  "/occasions/valentines": GIFTS2_DAY,
  "/occasions/christmas": GIFTS2_DAY,
  "/occasions/long-distance": GIFTS2_DAY,
  "/occasions/thanksgiving": GIFTS2_DAY,
  "/occasions/wedding": GIFTS2_DAY,
  "/occasions/graduation": GIFTS2_DAY,
  "/occasions/mothers-day": GIFTS2_DAY,
  "/occasions/fathers-day": GIFTS2_DAY,
  "/occasions/apology": GIFTS2_DAY,
  "/occasions/just-because": GIFTS2_DAY,
  // Its Spanish guide names the gift by its Spanish name since 23 Nov ("Truco o trato").
  "/occasions/halloween": GIFTS2_DAY,
  "/dates": DATES_LIVE,
  "/dates/*": DATES_LIVE,
  "/dates/ideas/*": DATES_LIVE,
  ...Object.fromEntries(WRITTEN_CITY_KIND_PAIRS.map((p) => [`/dates/${p.city}/${p.kind}`, DATES_LIVE])),
  "/trips": TRIPS2_LIVE,
  "/trips/*": TRIPS2_LIVE,
  "/trips/ideas/*": TRIPS2_LIVE,
  "/games": GAMES_LIVE,
  "/games/*": GAMES_LIVE,
  "/long-distance": TRIPS2_LIVE,
  "/tools/how-long-have-we-been-together": "2026-11-09",
  "/tools/halfway-between-two-cities": ROOMS_LIVE,
  "/tools/love-language-quiz": "2026-11-15",
  "/pricing": "2026-11-26",
  // The date the legal pages print at the top.
  "/legal/*": LEGAL_UPDATED,
  "/legal/terms": TERMS_UPDATED,
  "/legal/privacy": PRIVACY_UPDATED,
  "/legal/copyright": COPYRIGHT_UPDATED,
  [ABOUT_PATH]: ABOUT_UPDATED,
  [PT_LETTER_PATH]: PT_LETTER_UPDATED,
  // Each ecard page (content/ecards) carries its own day: the routine that writes them adds one at a time.
  ...Object.fromEntries(ECARD_PAGES.map((p) => [`/gifts/${p.slug}`, p.updated ?? p.added])),
  ...(PRESS_DATED ? { [PRESS_PATH]: PRESS_DATED } : {}),
};

/** The day a page last changed (its own date, else its section's), or undefined when it isn't known. */
export function pageUpdated(path: string): string | undefined {
  const own = PAGE_UPDATED[path];
  if (own) return own;
  const parent = path.slice(0, path.lastIndexOf("/"));
  return parent ? PAGE_UPDATED[`${parent}/*`] : undefined;
}
