import { hashString, mulberry32 } from "../_shared/random";
import { CUTOUTS, FRAME, META, src } from "./art-map";
import type { Pt, Quad } from "./quad";

/**
 * Where things are in the cake pictures, as fractions of the frame (x across, y down), and the
 * maths of the candles: which picture, where each wick is, how a flame sits on it, which candle a
 * finger meant, where the card goes, the order they go out in. Kept out of the component so a test
 * can hold it to the pictures.
 */

/** The fewest and the most candles the art has a cake for. */
export const LEAST = 3;
export const MOST = 25;

/** The frame's shape, width over height: the stage keeps it. */
export const ASPECT = FRAME.w / FRAME.h;

/** How many candles the cake has for this many notes: one each, never fewer than the art's least. */
export const candlesFor = (notes: number) => Math.min(MOST, Math.max(LEAST, Math.floor(notes)));

const two = (n: number) => String(n).padStart(2, "0");
/** The two pictures of a cake with `count` candles: every one unlit, and the room lit by all of them (no flames: those are the cut-out). */
export const cakeNames = (count: number) => ({ off: `cake-${two(count)}-off`, on: `cake-${two(count)}-on` });

type CakeMeta = { tips: Pt[]; cakeLeft: Pt; cakeRight: Pt; cakeTop: Pt; cakeFoot: Pt; standFoot: Pt };
const meta = (count: number) => META[cakeNames(count).off] as unknown as CakeMeta;

/** The top of each candle's wick in the picture: candle i is note i (they are not left to right). */
export const tipsFor = (count: number): Pt[] => meta(count)?.tips ?? [];
export const cakeOf = (count: number) => meta(count);

/** How tall a flame is, wick to tip, as a share of the stage's height: smaller on a crowded cake. */
export const flameHeight = (count: number) => 0.055 - ((Math.min(MOST, Math.max(LEAST, count)) - LEAST) / (MOST - LEAST)) * 0.015;

const FLAME_BOX = CUTOUTS.flame ?? [0.37593, 0.19063, 0.24815, 0.53125];
const FLAME_META = (META.flame ?? { wick: [0.5, 0.71482], tip: [0.5, 0.19767] }) as unknown as { wick: Pt; tip: Pt };
/** The flame picture's wick-to-tip length, in frame heights. */
const FLAME_SPAN = FLAME_META.wick[1] - FLAME_META.tip[1];

/**
 * How far down its own height a flame sits past the wick's top: a wick burns inside the foot of its flame, and a flame
 * whose foot was put on the wick's top stood a hair clear of the wax (measured on the 9 and 25 candle cakes).
 */
export const WICK_SINK = 0.2;

/**
 * One flame on a wick at `tip`, as a box in stage fractions: [left, top, width, height], and where its wick is
 * inside that box (what it is scaled and flickers about).
 */
export function flameBox(tip: Pt, count: number): { box: [number, number, number, number]; origin: Pt } {
  const r = flameHeight(count) / FLAME_SPAN;
  const w = FLAME_BOX[2] * r;
  const h = FLAME_BOX[3] * r;
  const ox = (FLAME_META.wick[0] - FLAME_BOX[0]) / FLAME_BOX[2];
  const oy = (FLAME_META.wick[1] - FLAME_BOX[1]) / FLAME_BOX[3];
  const foot = tip[1] + WICK_SINK * flameHeight(count);
  return { box: [tip[0] - ox * w, foot - oy * h, w, h], origin: [ox, oy] };
}

/** The card cut-out's shape, width over height, and the quad its words go in, as fractions of the card itself. */
const CARD_BOX = CUTOUTS.card ?? [0.06481, 0.16354, 0.87037, 0.68542];
export const CARD_ASPECT = (CARD_BOX[2] * FRAME.w) / (CARD_BOX[3] * FRAME.h);
const CARD_TEXT = ((META.card as { text?: Pt[] } | undefined)?.text ?? [
  [0.15701, 0.20921],
  [0.84299, 0.20921],
  [0.85416, 0.79947],
  [0.14584, 0.79947],
]) as Pt[];
export const CARD_QUAD = CARD_TEXT.map(([x, y]) => [(x - CARD_BOX[0]) / CARD_BOX[2], (y - CARD_BOX[1]) / CARD_BOX[3]] as const) as unknown as Quad;

/** The quad in px, on a card drawn `w` by `h`. */
export const cardQuad = (w: number, h: number): Quad => CARD_QUAD.map(([x, y]) => [x * w, y * h] as const) as unknown as Quad;

/** The stage on a screen of `width` by `height`: the whole frame, standing on the foot of the screen, centred. */
export function stageOn(width: number, height: number) {
  const h = Math.min(height, width / ASPECT);
  const w = h * ASPECT;
  return { left: (width - w) / 2, top: height - h, width: w, height: h };
}

export type CardPlace = { left: number; top: number; width: number; height: number; beside: boolean };

/** The least room kept round the card, in px; and how much of the corner the sound button takes. */
const MARGIN = 12;
const CORNER = 58;
/**
 * How much wider than its picture the card may be drawn: a plain cream card stretched reads as the same card, a little
 * squarer. A tall card is stretched a little; a short one (a small phone, where the cake leaves it least height) more,
 * so its words are not set smaller than they can be read.
 */
export const stretchFor = (h: number) => Math.min(1.4, Math.max(1.1, 1.1 + (280 - h) / 260));

/**
 * Where a note's card is held up, in px of the screen: above the cake, centred, as large as fits between the top of the
 * screen and the flames; or, where the screen is wide and low enough that there is more room beside the cake (a phone on
 * its side, a laptop), beside it on the left, clear of every flame. Never under the sound button in the corner.
 */
export function placeCard(width: number, height: number, count: number): CardPlace {
  const stage = stageOn(width, height);
  const tips = tipsFor(count);
  const highest = Math.min(...tips.map((t) => t[1]), 0.44);
  const flamesTop = stage.top + (highest - flameHeight(count) * 1.15) * stage.height;
  const fit = (boxW: number, boxH: number) => {
    const h = Math.max(0, Math.min(boxH, boxW / CARD_ASPECT));
    const w = Math.min(boxW, h * CARD_ASPECT * stretchFor(h));
    return { w, h };
  };

  // Above: under the corner's button only if it reaches across to it.
  const aboveH = flamesTop - MARGIN - MARGIN;
  let above = fit(width - 2 * MARGIN, aboveH);
  let aboveTop = MARGIN;
  if ((width + above.w) / 2 > width - CORNER) {
    above = fit(width - 2 * MARGIN, flamesTop - MARGIN - CORNER);
    const narrow = fit(width - 2 * CORNER, aboveH);
    if (narrow.h > above.h) above = narrow;
    else aboveTop = CORNER;
  }
  const placedAbove: CardPlace = { left: (width - above.w) / 2, top: aboveTop + Math.max(0, (flamesTop - MARGIN - aboveTop - above.h) / 2), width: above.w, height: above.h, beside: false };

  // Beside, on the left: from the screen's edge to a little short of the leftmost flame and the cake's side.
  const leftmost = Math.min(...tips.map((t) => t[0]), cakeOf(count)?.cakeLeft[0] ?? 0.3);
  const besideW = stage.left + (leftmost - 0.07) * stage.width - 2 * MARGIN;
  const besideH = Math.min(height - 2 * MARGIN, height * 0.78);
  const side = besideW > 0 ? fit(besideW, besideH) : { w: 0, h: 0 };
  if (side.h > above.h * 1.15) {
    const left = Math.max(MARGIN, stage.left + (leftmost - 0.07) * stage.width - MARGIN - side.w);
    return { left, top: Math.max(MARGIN, (height - side.h) * 0.42), width: side.w, height: side.h, beside: true };
  }
  return placedAbove;
}

/** The candle a finger meant, in stage fractions: a candle is its wick and the stick under it, about this long. */
const STICK = 0.13;

/**
 * Which candle a touch at (`x`, `y`) of the stage (fractions) means, among the first `people` candles (the rest are
 * nobody's). `px` and `py` are the stage's size in px, for distances a finger can be measured in. A touch almost on a
 * lit candle reads it again; otherwise the nearest unlit candle within reach is lit; a touch near only lit ones reads
 * the nearest; a touch far from the cake means nothing.
 */
export function pickCandle(tips: readonly Pt[], people: number, lit: ReadonlySet<number>, x: number, y: number, px: number, py: number, count: number): { index: number; light: boolean } | null {
  const top = flameHeight(count);
  const dist = (i: number) => {
    const [tx, ty] = tips[i];
    const cy = Math.min(Math.max(y, ty - top), ty + STICK);
    return Math.hypot((x - tx) * px, (y - cy) * py);
  };
  const reach = Math.max(24, 0.07 * px);
  const all = Array.from({ length: Math.min(people, tips.length) }, (_, i) => i);
  if (!all.length) return null;
  const nearest = all.reduce((a, b) => (dist(b) < dist(a) ? b : a));
  if (lit.has(nearest)) {
    const gap = Math.min(...all.filter((i) => i !== nearest).map((i) => Math.abs(tips[i][0] - tips[nearest][0]) * px), Infinity);
    const tight = Math.max(6, Math.min(16, gap * 0.45));
    // A lit candle with an unlit one as close beside it (they stand a hair apart on a crowded cake): the unlit one is meant.
    const beside = all.filter((i) => !lit.has(i) && dist(i) <= tight);
    if (dist(nearest) <= tight && !beside.length) return { index: nearest, light: false };
  }
  const unlit = all.filter((i) => !lit.has(i));
  if (unlit.length) {
    const best = unlit.reduce((a, b) => (dist(b) < dist(a) ? b : a));
    if (dist(best) <= reach) return { index: best, light: true };
  }
  return dist(nearest) <= reach && lit.has(nearest) ? { index: nearest, light: false } : null;
}

/** How long the candles take to go out, in seconds, a few at a time. */
export const BLOW_S = 0.6;

/** When each candle goes out after the breath, in seconds: a seeded order, in four or five puffs over BLOW_S. */
export function blowDelays(keys: readonly string[], count: number): number[] {
  const rand = mulberry32(hashString(`${keys.join("|")}|blow`));
  const order = Array.from({ length: count }, (_, i) => ({ i, r: rand() }))
    .sort((a, b) => a.r - b.r)
    .map((o) => o.i);
  const puffs = Math.min(count, count <= 4 ? 2 : count <= 10 ? 4 : 5);
  const out = new Array<number>(count).fill(0);
  order.forEach((i, k) => {
    const puff = Math.floor((k * puffs) / count);
    out[i] = +(((puff / Math.max(1, puffs - 1)) * BLOW_S * 0.85 + rand() * 0.06).toFixed(3));
  });
  return out;
}

/** Each flame's own flicker, seeded from its person's key: how long a cycle is and where in it it starts. */
export function flickerOf(key: string): { duration: number; delay: number; sway: number } {
  const rand = mulberry32(hashString(`${key}|flame`));
  return { duration: +(1.6 + rand() * 1.4).toFixed(2), delay: -+(rand() * 3).toFixed(2), sway: +(0.6 + rand() * 0.8).toFixed(2) };
}

/** How warm the room is with `lit` of `count` candles burning: the "on" picture's opacity, eased so the first few already show. */
export const warmth = (lit: number, count: number) => (count <= 0 ? 0 : Math.pow(Math.min(1, Math.max(0, lit / count)), 0.8));

/** The four pictures a cake of `count` candles opens on. */
export const artFor = (count: number) => [cakeNames(count).off, cakeNames(count).on, "flame", "card"].map(src);

/* ------------------------------------------------------------------------------------------------
 * The words on a card: sizes tried largest first, as shares of the box's width, by how much there is.
 * ---------------------------------------------------------------------------------------------- */

/** Note sizes, as a share of the words' box width, largest first. */
export const NOTE_STEPS = [0.112, 0.102, 0.094, 0.087, 0.08, 0.074, 0.068, 0.063, 0.058, 0.054] as const;
/** The name is written a little larger than the note, and smaller again if it is long. */
export const nameScale = (name: string) => ([...name].length > 16 ? 1.05 : [...name].length > 10 ? 1.2 : 1.35);

/** The smallest a note is set before its photo is printed smaller to make room: under it, words stop reading on a phone. */
export const READABLE_PX = 11;
/** How large a photo is printed, as a share of its most, tried in turn when the words need the room. */
export const PHOTO_SCALES = [1, 0.7, 0.5] as const;

/**
 * The sizes a card's words and photo are tried at, best first, for a box of words `boxW` px wide: every note size with
 * the photo at its most, as long as the note is still readable; then the photo smaller; the last photo size at every note
 * size, so something always fits.
 */
export function fitTries(boxW: number, photo: boolean): { size: number; photo: number }[] {
  const sizes = NOTE_STEPS.map((f) => +(f * boxW).toFixed(2));
  if (!photo) return sizes.map((size) => ({ size, photo: 1 }));
  return PHOTO_SCALES.flatMap((scale, j) => sizes.filter((size) => j === PHOTO_SCALES.length - 1 || size >= READABLE_PX).map((size) => ({ size, photo: scale })));
}

/** A first guess at the size, by length, before anything has been measured (the server's HTML, the first frame). */
export function guessStep(note: string, photo: boolean): number {
  const n = [...note].length;
  const base = n <= 40 ? 0 : n <= 70 ? 2 : n <= 100 ? 4 : 5;
  return Math.min(NOTE_STEPS.length - 1, base + (photo ? 2 : 0));
}

/** The most of the card's height a photo is printed at: less where a long note needs the room. */
export const photoShare = (note: string, cardHeight = 400) => ([...note].length > 80 ? 0.3 : 0.4) * (cardHeight < 260 ? 0.8 : 1);

/** A photo's box on the card, in px: its own shape, no taller than `most`, no wider than `width`. */
export function photoBox(photo: { width: number; height: number }, width: number, most: number): { w: number; h: number } {
  const shape = Math.min(2.2, Math.max(0.4, photo.width / Math.max(1, photo.height)));
  const h = Math.min(most, width / shape);
  return { w: h * shape, h };
}
