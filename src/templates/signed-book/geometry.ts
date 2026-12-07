/**
 * The maths of the book, kept out of the component so a test can hold it: laying a flat page onto a
 * four-cornered patch of the picture (a homography, drawn by CSS `matrix3d`), the turning leaf as sixteen
 * strips, which pictures a turn plays, a finger's drag, and when the paper is heard.
 *
 * Every point is [x, y] in the picture's own pixels (FRAME.w × FRAME.h), y down. The anchors come in
 * as fractions of the frame (art-map.ts) and are multiplied out here, so nothing depends on the
 * pictures' resolution: the half-size preview pass and the final renders give the same layout.
 */
import { FRAME, FRAMES, META } from "./art-map";

export type Pt = readonly [number, number];
/** Four corners, clockwise from the top left as the reader sees them. */
export type Quad = readonly [Pt, Pt, Pt, Pt];
/** x → X: [a, b, c, d, e, f, g, h] with X = (a x + b y + c) / (g x + h y + 1), Y = (d x + e y + f) / (g x + h y + 1). */
export type Homography = readonly [number, number, number, number, number, number, number, number];

// ---------- the homography ----------

/** The homography that takes the unit square's corners (0,0) (1,0) (1,1) (0,1) to the quad's. */
export function squareToQuad(q: Quad): Homography {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const sx = x0 - x1 + x2 - x3;
  const sy = y0 - y1 + y2 - y3;
  if (Math.abs(sx) < 1e-12 && Math.abs(sy) < 1e-12) {
    // a parallelogram: affine
    return [x1 - x0, x3 - x0, x0, y1 - y0, y3 - y0, y0, 0, 0];
  }
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den;
  const h = (dx1 * sy - sx * dy1) / den;
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h];
}

/** Where the homography takes (u, v). */
export function mapPoint(H: Homography, u: number, v: number): [number, number] {
  const [a, b, c, d, e, f, g, h] = H;
  const w = g * u + h * v + 1;
  return [(a * u + b * v + c) / w, (d * u + e * v + f) / w];
}

/** The homography that undoes this one. */
export function invert(H: Homography): Homography {
  const [a, b, c, d, e, f, g, h] = H;
  // the inverse of [[a b c] [d e f] [g h 1]], by its adjugate, scaled so its last entry is 1
  const A = e - f * h;
  const B = c * h - b;
  const C = b * f - c * e;
  const D = f * g - d;
  const E = a - c * g;
  const F = c * d - a * f;
  const G = d * h - e * g;
  const Hh = b * g - a * h;
  const I = a * e - b * d;
  return [A / I, B / I, C / I, D / I, E / I, F / I, G / I, Hh / I];
}

/**
 * A CSS `matrix3d` (with `transform-origin: 0 0`) that lays the box (x0, y0, w, h) of an element, in the
 * element's own pixels, exactly onto the quad.
 */
export function rectToQuad(x0: number, y0: number, w: number, h: number, q: Quad): string {
  const [a, b, c, d, e, f, g, hh] = squareToQuad(q);
  // first the box onto the unit square: u = (x - x0) / w, v = (y - y0) / h
  const A = a / w;
  const B = b / h;
  const C = c - (a * x0) / w - (b * y0) / h;
  const D = d / w;
  const E = e / h;
  const F = f - (d * x0) / w - (e * y0) / h;
  const G = g / w;
  const Hh = hh / h;
  const W = 1 - (g * x0) / w - (hh * y0) / h;
  const n = (v: number) => (Math.abs(v) < 1e-12 ? "0" : String(+v.toPrecision(10)));
  // column-major: x' = A x + B y + C, y' = D x + E y + F, w' = G x + Hh y + W
  return `matrix3d(${[A, D, 0, G, B, E, 0, Hh, 0, 0, 1, 0, C, F, 0, W].map(n).join(",")})`;
}

// ---------- the anchors ----------

const px = (p: unknown): Pt => {
  const [x, y] = (Array.isArray(p) ? p : [0, 0]) as [number, number];
  return [x * FRAME.w, y * FRAME.h];
};
const quadOf = (name: string, key: string): Quad | null => {
  const raw = META[name]?.[key];
  if (!Array.isArray(raw) || raw.length !== 4) return null;
  return raw.map(px) as unknown as Quad;
};
const has = (name: string) => (FRAMES as readonly string[]).includes(name);

/** The right-hand page's paper on a picture, in frame pixels. */
export function pageQuad(name: string): Quad {
  return quadOf(name, "pageRight") ?? quadOf("book-read", "pageRight") ?? [[0, 0], [FRAME.w, 0], [FRAME.w, FRAME.h], [0, FRAME.h]];
}

/** The page's shape (width over height), from the render: the paper is 0.126 by 0.186 of a metre. */
export const PAGE_ASPECT = 0.126 / 0.186;
/** The box a page's words are set in, in its own pixels: about the page's size in the picture, so the ink is drawn near 1:1. */
export const CONTENT_W = Math.round(FRAME.w * 0.8);
export const CONTENT_H = Math.round(CONTENT_W / PAGE_ASPECT);

/**
 * The print's dark window in the page's own unit square (u across from the gutter, v down from the head):
 * the `photo` quad of the print picture, taken back through that picture's page.
 */
export function photoWindow(): Quad {
  const name = has("book-read-print") ? "book-read-print" : "book-read";
  const q = quadOf(name, "photo");
  if (!q) return [[0.25, 0.04], [0.75, 0.04], [0.75, 0.3], [0.25, 0.3]];
  const back = invert(squareToQuad(pageQuad(name)));
  return q.map(([x, y]) => mapPoint(back, x, y)) as unknown as Quad;
}

/** The foot of the print, in the page's unit square: the note starts under it. */
export function printFoot(): number {
  const name = has("book-read-print") ? "book-read-print" : "book-read";
  const p = META[name]?.printFoot;
  const win = photoWindow();
  const lowest = Math.max(win[2][1], win[3][1]);
  if (!Array.isArray(p)) return lowest + 0.06;
  const [x, y] = px(p);
  return Math.max(lowest, mapPoint(invert(squareToQuad(pageQuad(name))), x, y)[1]);
}

// ---------- the leaf ----------

const TURN_NAME = /^book-turn-(\d{3})$/;
const three = (n: number) => String(n).padStart(3, "0");
/**
 * The leaf's angle about the gutter on each of the turn's pictures, in degrees, rising: one every five degrees while
 * the leaf is in the frame (it has gone over the gutter and out of it by about 110), then a few as its shadow leaves
 * the page. Read from the pictures' names (`book-turn-045`).
 *
 * The first turn was seven pictures fifteen degrees apart, cross-faded, and the leaf stopped at 105° and dissolved:
 * two leaves at once most of the way (the owner, 7 Dec 2026: "the turning of the pages is really bad").
 */
export const TURN_DEGS: readonly number[] = (FRAMES as readonly string[])
  .map((n) => TURN_NAME.exec(n))
  .flatMap((m) => (m ? [Number(m[1])] : []))
  .sort((a, b) => a - b);
/** How many pictures the turn has between one page at rest and the next. */
export const TURN_STEPS = TURN_DEGS.length;
/** A turn's position runs from 0 (this page at rest) through the steps to TURN_END (the next page at rest). */
export const TURN_END = TURN_STEPS + 1;
/** Strips the leaf's words are laid on: the seventeen points along its head and foot make sixteen. */
export const STRIPS = 16;

/** The leaf's angle at a turn's position: 0 lying on this page, 180 lying on the one before. */
export function degAt(pos: number): number {
  const p = Math.min(TURN_END, Math.max(0, pos));
  const k = Math.min(TURN_END - 1, Math.floor(p));
  const at = (i: number) => (i <= 0 ? 0 : i >= TURN_END ? 180 : TURN_DEGS[i - 1]);
  return at(k) + (at(k + 1) - at(k)) * (p - k);
}

export type Leaf = { top: Pt[]; bottom: Pt[] };

/** The leaf lying flat: the page's own head and foot, cut at the same seventeen places. */
export function flatLeaf(page: Quad = pageQuad("book-read")): Leaf {
  const H = squareToQuad(page);
  const at = (v: number) => Array.from({ length: STRIPS + 1 }, (_, i) => mapPoint(H, i / STRIPS, v) as Pt);
  return { top: at(0), bottom: at(1) };
}

/** The leaf on turn picture `k` (1…TURN_STEPS), from the render. */
export function leafStep(k: number): Leaf | null {
  const name = `book-turn-${three(TURN_DEGS[k - 1] ?? 0)}`;
  const top = META[name]?.leafTop;
  const bottom = META[name]?.leafBottom;
  if (!Array.isArray(top) || !Array.isArray(bottom) || top.length !== STRIPS + 1 || bottom.length !== STRIPS + 1) return null;
  return { top: top.map(px), bottom: bottom.map(px) };
}

const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mixLeaf = (a: Leaf, b: Leaf, t: number): Leaf => ({ top: a.top.map((p, i) => mix(p, b.top[i], t)), bottom: a.bottom.map((p, i) => mix(p, b.bottom[i], t)) });

/**
 * How far one turn picture has given way to the next, a share `f` of the way between them. The pictures are five
 * degrees apart, so the two blended are all but the same leaf, as a film frame blurs a moving page; still, a picture
 * holds alone for the first and last three tenths of a step, so a finger that stops is far likelier to rest on one
 * picture than between two. The words ride the same share, so they lie on whichever leaf is seen.
 */
export function dissolve(f: number): number {
  const x = Math.min(1, Math.max(0, (f - 0.3) / 0.4));
  return x * x * (3 - 2 * x);
}

/** Which two turn pictures show at `pos`, and how far the upper one has come in (see `dissolve`). */
export function turnPair(pos: number): { lower: number; frac: number } {
  const { lower, frac } = framePair(pos, TURN_END);
  return { lower, frac: dissolve(frac) };
}

/**
 * The leaf at a turn's position, its points carried between the two pictures either side of it. Null once it has
 * left the page (past the last step), or where the pictures carry no leaf.
 */
export function leafAt(pos: number, steps: readonly (Leaf | null)[] = LEAVES): Leaf | null {
  if (pos <= 0) return FLAT;
  if (pos >= TURN_END) return null;
  const k = Math.floor(pos);
  const t = dissolve(pos - k);
  const a = k === 0 ? FLAT : steps[k - 1];
  const b = k + 1 >= TURN_END ? null : steps[k];
  if (!a) return null;
  if (!b) return a;
  return mixLeaf(a, b, t);
}

/** The leaf's strip `i` as a quad: the part of the page between u = i/8 and (i+1)/8. */
export function stripQuad(leaf: Leaf, i: number): Quad {
  return [leaf.top[i], leaf.top[i + 1], leaf.bottom[i + 1], leaf.bottom[i]];
}

/** A quad's area, signed by which way round its corners go: the sign flips when the paper is seen from its back. */
export function signedArea(q: Quad): number {
  let a = 0;
  for (let i = 0; i < 4; i++) {
    const [x0, y0] = q[i];
    const [x1, y1] = q[(i + 1) % 4];
    a += x0 * y1 - x1 * y0;
  }
  return a / 2;
}

/**
 * How much of strip `i` of the leaf is to be inked: none where the paper has curled over past edge-on and its back is
 * toward the reader (its corners go round the other way), fading in from edge-on, where a strip is a sliver.
 */
export function stripFacing(leaf: Leaf, i: number): number {
  const flat = signedArea(stripQuad(FLAT, i));
  if (!flat) return 0;
  const r = signedArea(stripQuad(leaf, i)) / flat;
  return Math.min(1, Math.max(0, (r - 0.04) / 0.14));
}

/** The leaf's outline: along its head from the gutter, back along its foot. */
export function leafOutline(leaf: Leaf): Pt[] {
  return [...leaf.top, ...[...leaf.bottom].reverse()];
}

/**
 * Everything on the picture but the leaf, as a CSS `clip-path`: the next page's words show where the paper under the
 * leaf is in sight, and never through it.
 */
export function underClip(leaf: Leaf | null): string | undefined {
  if (!leaf) return undefined;
  const f = (p: Pt) => `${p[0].toFixed(2)}px ${p[1].toFixed(2)}px`;
  const pad = 4 * FRAME.w;
  const outer = [[-pad, -pad], [FRAME.w + pad, -pad], [FRAME.w + pad, FRAME.h + pad], [-pad, FRAME.h + pad], [-pad, -pad]] as Pt[];
  return `polygon(evenodd, ${[...outer, ...leafOutline(leaf), leafOutline(leaf)[0]].map(f).join(", ")})`;
}

/** How much of the leaf's words are seen: whole while its face is toward the reader, gone as it stands up past 60° to 75°. */
export function leafInk(pos: number): number {
  const deg = degAt(pos);
  if (deg <= 60) return 1;
  if (deg >= 75) return 0;
  return (75 - deg) / 15;
}

/** The paper under the leaf in its shadow: deepest as the leaf stands over it, lifting as it goes over the gutter. */
export const underShade = (pos: number) => 1 - 0.52 * Math.sin(Math.PI * Math.min(1, degAt(pos) / 115));

// ---------- the pictures ----------

export const OPEN = "book-open";
const LEAN_NAME = /^book-lean-\d+$/;
/** The wide shot, the steps of leaning in (as many as were rendered, in order), and the reading view. */
export const LEAN: readonly string[] = [OPEN, ...(FRAMES as readonly string[]).filter((n) => LEAN_NAME.test(n)).sort(), "book-read"];
export const LEAN_END = LEAN.length - 1;

/** The reading view of a page: with a taped print at its head if it has a photo. */
export const readPicture = (photo: boolean) => (photo && has("book-read-print") ? "book-read-print" : "book-read");

/**
 * Turn picture `k` (1…TURN_STEPS) of a leaf, by whether the leaf (this page) and the page under it (the next) have a
 * photo. The leaf's own print is rendered only while its face is seen (to 70°): past that the leaf shows its back,
 * the same with a print or without, so the picture without one stands in.
 */
export function turnPicture(k: number, leafPhoto: boolean, underPhoto: boolean): string {
  const base = `book-turn-${three(TURN_DEGS[k - 1] ?? 0)}`;
  const wanted = leafPhoto && underPhoto ? ["-ul", "-u"] : leafPhoto ? ["-l"] : underPhoto ? ["-u"] : [];
  for (const suffix of wanted) if (has(base + suffix)) return base + suffix;
  return base;
}

/** Every picture of a turn from one page to the next, position 0 to TURN_END. */
export function turnPictures(leafPhoto: boolean, underPhoto: boolean): string[] {
  return [readPicture(leafPhoto), ...Array.from({ length: TURN_STEPS }, (_, i) => turnPicture(i + 1, leafPhoto, underPhoto)), readPicture(underPhoto)];
}

/** Which two pictures show, and how far the upper one has faded in. `pos` runs 0…last. */
export function framePair(pos: number, last: number): { lower: number; frac: number } {
  const p = Math.min(last, Math.max(0, pos));
  const lower = Math.min(last - 1, Math.floor(p));
  return { lower, frac: p - lower };
}

/** The quad of a page between two pictures of a film (the lean), carried between them. */
export function quadBetween(a: Quad, b: Quad, t: number): Quad {
  return a.map((p, i) => mix(p, b[i], t)) as unknown as Quad;
}

// ---------- a finger, and the film ----------

/** A finger crosses this share of the stage's width to turn a page all the way. */
export const DRAG_TRAVEL = 0.7;
/** Let go past the middle and the turn finishes; before it, it falls back. */
export const RELEASE_AT = TURN_END / 2;

/** The turn's position under a finger that started at `x0` with the turn at `from`; leftward turns forward. */
export function dragTo(from: number, x0: number, x: number, stageWidth: number): number {
  const travel = Math.max(1, stageWidth * DRAG_TRAVEL);
  return Math.min(TURN_END, Math.max(0, from + ((x0 - x) / travel) * TURN_END));
}

/** Where a turn let go at `pos` goes: on to the next page, or back to where it started from. */
export const settleTo = (pos: number) => (pos > RELEASE_AT ? TURN_END : 0);

/** A turn played by itself (a tap, a key, a button): slow off the page, quick in the middle, slow onto the next. */
export const TURN_MS = 1050;
export const turnEase = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};
/** What a turn does after the finger lets go: quickest at once, settling as it lands. */
export const settleEase = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 2;
/** How long the rest of a turn takes from `pos` to `to`. */
export const settleMs = (pos: number, to: number) => Math.round(180 + (Math.abs(to - pos) / TURN_END) * 620);

/** The lean-in, touched once: about 0.9 s. */
export const LEAN_MS = 900;

/** When in a movement of `ms` along `curve` it is quickest, as a share of it (sampled). */
export function quickest(curve: (t: number) => number, samples = 200): number {
  let best = 0;
  let at = 0;
  for (let i = 0; i < samples; i++) {
    const t = i / samples;
    const v = curve(t + 1 / samples) - curve(t);
    if (v > best) {
      best = v;
      at = t + 0.5 / samples;
    }
  }
  return at;
}

/**
 * The paper's sound for a movement of `ms` along `curve`: a rustle centred where the leaf is quickest (its loudest is in
 * its middle), a frame or two late as a state change is drawn. `delay` in seconds, `ms` in milliseconds.
 */
export function rustleCue(ms: number, curve: (t: number) => number, lag = 0.04): { delay: number; ms: number } {
  const length = Math.max(300, Math.min(900, ms * 0.6));
  const centre = (quickest(curve) * ms) / 1000;
  // never before the leaf has started to move
  return { delay: Math.max(lag, lag + centre - length / 2000), ms: length };
}

// ---------- the leaves from the pictures ----------

const FLAT = flatLeaf();
const LEAVES: (Leaf | null)[] = Array.from({ length: TURN_STEPS }, (_, i) => leafStep(i + 1));
/** Whether the pictures carry the leaf's points (the full set does; an older pass did not). */
export const HAS_LEAF = LEAVES.every(Boolean);
