import { FRAME, META, src } from "./art-map";
import type { Quad } from "./homography";

/**
 * Where things are in the pictures, in their own pixels (FRAME.w × FRAME.h), and the maths of the
 * push-in, the plaque's words and the dust. Kept out of the component so a test can hold them.
 */

/** A box as [left, top, width, height] in frame pixels. */
export type Box = readonly [number, number, number, number];

/** A frame's plaque, its four corners clockwise from the top left, in frame pixels. */
function plaqueOf(frame: string): Quad {
  const q = (META[frame]?.plaque ?? [[0.3, 0.8], [0.7, 0.8], [0.7, 0.9], [0.3, 0.9]]) as [number, number][];
  return q.map(([x, y]) => [x * FRAME.w, y * FRAME.h] as const) as unknown as Quad;
}

/** The plaque in the wide frames (`dark`, `lit`): small, under the trophy. */
export const WIDE_PLAQUE = plaqueOf("lit");
/** The plaque in the close frames (`plaque`, `plaque-dusty`): across most of the screen. */
export const CLOSE_PLAQUE = plaqueOf("plaque");

export function boundsOf(q: Quad): Box {
  const xs = q.map((p) => p[0]);
  const ys = q.map((p) => p[1]);
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  return [x0, y0, Math.max(...xs) - x0, Math.max(...ys) - y0];
}

export function centreOf(q: Quad): [number, number] {
  return [q.reduce((s, p) => s + p[0], 0) / 4, q.reduce((s, p) => s + p[1], 0) / 4];
}

/** A box grown by `share` of its own size about its middle (0.3: 30% bigger). */
export function grow(b: Box, share: number): Box {
  const dw = (b[2] * share) / 2;
  const dh = (b[3] * share) / 2;
  return [b[0] - dw, b[1] - dh, b[2] + 2 * dw, b[3] + 2 * dh];
}

/** Where to tap in the wide shot: the plaque, 30% bigger than itself. */
export const PLAQUE_HIT: Box = grow(boundsOf(WIDE_PLAQUE), 0.3);

/** The trophy's rim and cup in the wide frames, in frame pixels. */
const pt = (name: string): [number, number] => {
  const p = (META.lit?.[name] ?? [0.5, 0.5]) as [number, number];
  return [p[0] * FRAME.w, p[1] * FRAME.h];
};
export const RIM = pt("rim");
export const CUP = pt("cup");

/* ------------------------------------------------------------------------------------ the push-in */

/** A camera move as a scale and an offset: a point (x, y) of the wide frame lands at (s·x + tx, s·y + ty). */
export type Move = { s: number; tx: number; ty: number };

/**
 * The scale and offset that lay one quad on another as closely as a scale and a shift can (no turn,
 * no skew): the least-squares fit of the four corners. The wide shot's plaque, pushed in by this, lies
 * on the close shot's plaque.
 */
export function fitMove(from: Quad, to: Quad): Move {
  const [fx, fy] = centreOf(from);
  const [tx, ty] = centreOf(to);
  let num = 0;
  let den = 0;
  for (let i = 0; i < 4; i++) {
    const dx = from[i][0] - fx;
    const dy = from[i][1] - fy;
    num += dx * (to[i][0] - tx) + dy * (to[i][1] - ty);
    den += dx * dx + dy * dy;
  }
  const s = den > 0 ? num / den : 1;
  return { s, tx: tx - s * fx, ty: ty - s * fy };
}

/** The whole push-in: from the wide shot to the close one. */
export const PUSH = fitMove(WIDE_PLAQUE, CLOSE_PLAQUE);

/** Ease in and out: a camera on a dolly starts and stops gently. */
export function easeInOut(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * The camera `e` of the way in (0 wide, 1 close). The scale grows evenly in steps of its own size (so the
 * push feels even), and the plaque's middle travels in a straight line to where the close shot has it.
 */
export function moveAt(e: number, move: Move = PUSH, from: Quad = WIDE_PLAQUE): Move {
  const k = Math.min(1, Math.max(0, e));
  const s = Math.pow(move.s, k);
  const [cx, cy] = centreOf(from);
  const ex = move.s * cx + move.tx;
  const ey = move.s * cy + move.ty;
  const px = cx + (ex - cx) * k;
  const py = cy + (ey - cy) * k;
  return { s, tx: px - s * cx, ty: py - s * cy };
}

/** How long the push-in takes, and how much of its end the close shot fades in over. */
export const PUSH_MS = 900;
export const FADE_SHARE = 0.4;
/** How far the close shot has faded in, `t` of the way through the push-in (by the clock, not the ease). */
export const closeOpacity = (t: number) => Math.min(1, Math.max(0, (t - (1 - FADE_SHARE)) / FADE_SHARE));

/* ------------------------------------------------------------------------------- the plaque's words */

/** The plaque the words are laid out on, in its own flat pixels: the close shot's plaque, squared up. */
export const PLATE = (() => {
  const b = boundsOf(CLOSE_PLAQUE);
  return { w: Math.round(b[2]), h: Math.round(b[3]) };
})();

/** An engraver's capitals, letter-spaced 0.06em: how far one runs on, on average, in ems. A little generous, so a line never overruns. */
export const ADVANCE = 0.74;
/** Line height, in ems. */
export const LEADING = 1.12;
/** The award's lines may run across this share of the plaque, and the whole block down this share of it. */
export const FILL_W = 0.86;
export const FILL_H = 0.8;
/** The name line is at most this share of the award's size, and sits this far (in award ems) below it. */
export const NAME_SHARE = 0.55;
export const NAME_GAP = 0.32;
/** The largest the award is cut, as a share of the plaque's height: a two-word award is a plaque, not a banner. */
export const BIGGEST = 0.2;

export type PlaqueText = {
  /** The award, in capitals, one to three lines. */
  lines: string[];
  /** The award's size, in plate pixels. */
  size: number;
  /** "AWARDED TO JAKE", in capitals. */
  name: string;
  nameSize: number;
  /** The block's height, in plate pixels. */
  height: number;
};

const widthOf = (line: string, size: number) => line.length * ADVANCE * size;

/** The best way to break `words` into `n` lines: the one whose longest line is shortest. */
function balance(words: string[], n: number): string[] {
  if (n <= 1 || words.length <= 1) return [words.join(" ")];
  let best: string[] = [words.join(" ")];
  let bestLong = Infinity;
  const tryCut = (cuts: number[]) => {
    const edges = [0, ...cuts, words.length];
    const lines = edges.slice(1).map((e, i) => words.slice(edges[i], e).join(" "));
    const long = Math.max(...lines.map((l) => l.length));
    // Shortest longest line; among equals, the one whose lines are most alike.
    const spread = Math.max(...lines.map((l) => l.length)) - Math.min(...lines.map((l) => l.length));
    if (long < bestLong || (long === bestLong && spread < Math.max(...best.map((l) => l.length)) - Math.min(...best.map((l) => l.length)))) {
      best = lines;
      bestLong = long;
    }
  };
  if (n === 2) for (let a = 1; a < words.length; a++) tryCut([a]);
  else for (let a = 1; a < words.length - 1; a++) for (let b = a + 1; b < words.length; b++) tryCut([a, b]);
  return best;
}

/**
 * The award cut into the plaque: in capitals, broken by words into one to three balanced lines, then
 * "AWARDED TO {NAME}" smaller under it. Returns the size that keeps every line inside 86% of the plate's
 * width and the whole block inside 80% of its height, choosing the number of lines that lets it be largest.
 */
export function fitPlaque(text: string, nameLine: string, plate: { w: number; h: number } = PLATE): PlaqueText {
  const award = text.trim().replace(/\s+/g, " ").toUpperCase();
  const name = nameLine.trim().replace(/\s+/g, " ").toUpperCase();
  const words = award ? award.split(" ") : [];
  const maxW = plate.w * FILL_W;
  const maxH = plate.h * FILL_H;
  const cap = plate.h * BIGGEST;
  let pick: { lines: string[]; size: number } = { lines: [award], size: 0 };
  for (let n = 1; n <= Math.min(3, Math.max(1, words.length)); n++) {
    const lines = balance(words, n);
    const longest = Math.max(1, ...lines.map((l) => l.length));
    const byWidth = maxW / (longest * ADVANCE);
    const byHeight = maxH / (lines.length * LEADING + NAME_GAP + NAME_SHARE * LEADING);
    const size = Math.min(byWidth, byHeight, cap);
    // One line more only if it lets the words be noticeably bigger.
    if (size > pick.size * 1.04) pick = { lines, size };
  }
  const nameSize = Math.min(pick.size * NAME_SHARE, maxW / (Math.max(1, name.length) * ADVANCE));
  const height = pick.lines.length * LEADING * pick.size + NAME_GAP * pick.size + LEADING * nameSize;
  return { lines: pick.lines, size: pick.size, name, nameSize, height };
}

/** Whether every line of `t` fits the plate as `fitPlaque` promises (for the tests, and a guard in the component). */
export function fitsPlate(t: PlaqueText, plate: { w: number; h: number } = PLATE): boolean {
  const maxW = plate.w * FILL_W + 0.01;
  return t.lines.every((l) => widthOf(l, t.size) <= maxW) && widthOf(t.name, t.nameSize) <= maxW && t.height <= plate.h * FILL_H + 0.01;
}

/* ------------------------------------------------------------------------------------- the dust */

/** The margin of dust past the plaque's edge, in frame pixels, so no bright rim shows round the rubbed layer. */
const DUST_MARGIN = 6;
/** The dusty layer: the close shot's plaque and a hair round it, in frame pixels. */
export const DUST_BOX: Box = (() => {
  const b = boundsOf(CLOSE_PLAQUE);
  return [Math.floor(b[0] - DUST_MARGIN), Math.floor(b[1] - DUST_MARGIN), Math.ceil(b[2] + 2 * DUST_MARGIN), Math.ceil(b[3] + 2 * DUST_MARGIN)];
})();
/** The plaque itself inside the dusty layer, as shares of the layer. */
export const PLAQUE_IN_DUST = (() => {
  const b = boundsOf(CLOSE_PLAQUE);
  return { u0: (b[0] - DUST_BOX[0]) / DUST_BOX[2], v0: (b[1] - DUST_BOX[1]) / DUST_BOX[3], u1: (b[0] + b[2] - DUST_BOX[0]) / DUST_BOX[2], v1: (b[1] + b[3] - DUST_BOX[1]) / DUST_BOX[3] };
})();
/** The layer's height over its width: what keeps the brush round. */
export const DUST_ASPECT = DUST_BOX[3] / DUST_BOX[2];
/** The fingertip's radius, as a share of the layer's width. */
export const BRUSH = 0.075;
/** Once this share of the plaque's own area is rubbed, the rest of the dust goes by itself. */
export const CLEAN_AT = 0.65;

/**
 * The keyboard's five strokes, as heights across the plaque (shares of the plaque, top to bottom): the
 * middle first, where the words are, then out. Each is 14% of the plaque, so four leave it short of
 * `CLEAN_AT` and the fifth finishes it.
 */
export const KEY_BANDS: readonly (readonly [number, number])[] = [0.43, 0.57, 0.29, 0.71, 0.15].map((c) => [c - 0.07, c + 0.07] as const);

/** A keyboard band, from shares of the plaque to shares of the dusty layer. */
export function bandInDust(band: readonly [number, number]): [number, number] {
  const { v0, v1 } = PLAQUE_IN_DUST;
  return [v0 + band[0] * (v1 - v0), v0 + band[1] * (v1 - v0)];
}

/* --------------------------------------------------------------------------------------- the rest */

/** Every picture the scene shows: fetched behind the loading screen and decoded before the stage appears. */
export const AWARD_ART = ["dark", "lit", "plaque", "plaque-dusty"].map(src);
