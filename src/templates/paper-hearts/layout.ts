/**
 * The numbers the cut-paper scene is made of, in the units of the approved look test (a 1080 × 1920
 * picture). The stage is wider than that picture so the hills and the sky run edge to edge on a laptop:
 * it spans x -1660 … 2740 (wide enough that even a landscape phone sees all of its height), and the couple, the moon and the hearts stay inside 100 … 980.
 */
import { hashString, mulberry32 } from "../_shared/random";

export const VB = { x: -1660, w: 4400, h: 1920 } as const;
export const VIEWBOX = `${VB.x} 0 ${VB.w} ${VB.h}`;

type Pt = readonly [number, number];

/** A heart hanging on its string: where its centre is, how big, and which paper it is cut from. */
export type Hanging = { x: number; y: number; s: number; tone: 0 | 1 | 2 };

/** Three, four or five hearts, laid out by hand. Four is the look test's own (the last moved in for a narrow phone). */
const LAYOUTS: Record<3 | 4 | 5, Hanging[]> = {
  3: [
    { x: 275, y: 390, s: 1.9, tone: 0 },
    { x: 545, y: 255, s: 1.45, tone: 1 },
    { x: 815, y: 350, s: 1.7, tone: 0 },
  ],
  4: [
    { x: 250, y: 370, s: 2, tone: 0 },
    { x: 470, y: 250, s: 1.4, tone: 1 },
    { x: 690, y: 440, s: 1.25, tone: 2 },
    { x: 880, y: 330, s: 1.6, tone: 0 },
  ],
  5: [
    { x: 225, y: 400, s: 1.75, tone: 0 },
    { x: 395, y: 250, s: 1.35, tone: 1 },
    { x: 560, y: 455, s: 1.45, tone: 0 },
    { x: 725, y: 290, s: 1.25, tone: 2 },
    { x: 880, y: 405, s: 1.55, tone: 0 },
  ],
};

export function hangingLayout(count: number): Hanging[] {
  const n = Math.min(5, Math.max(3, Math.round(count))) as 3 | 4 | 5;
  return LAYOUTS[n];
}

/** The heart's own box, in its local units (the heart path spans about ±34 × -33…30). */
export const HEART_BOX = { x: -42, y: -40, w: 84, h: 76 } as const;

/** The share of the screen's height kept clear above the highest heart on a short landscape screen. */
export const HEADROOM = 0.15;

/**
 * How far to let the hearts down on their strings, in scene units, on a short landscape screen
 * (a phone on its side): there the picture is cropped top and bottom, and the highest heart sat in
 * the top 7% of the screen, under any bar a page lays over the gift. Lowered, every heart's top is
 * at least HEADROOM of the height from the top edge; never so far that a heart meets the moon.
 * Portrait screens and tall ones keep the look test's own layout.
 */
export function heartsDrop(width: number, height: number, hearts: readonly Hanging[]): number {
  if (!(width > height) || height <= 0 || height >= 560) return 0;
  const stageH = Math.max(height, (width * VB.h) / VB.w);
  const su = stageH / VB.h;
  const cropped = (stageH - height) / 2;
  const top = Math.min(...hearts.map((h) => h.y + HEART_BOX.y * h.s));
  const bottom = Math.max(...hearts.map((h) => h.y + (HEART_BOX.y + HEART_BOX.h) * h.s));
  const need = (HEADROOM * height + cropped) / su - top;
  const room = MOON.y - MOON.r - 20 - bottom;
  return Math.max(0, Math.min(need, room));
}
/** Where the string meets the heart, in the heart's local units. */
export const HEART_NOTCH = -18;

/** Where the k-th heart to fall comes to rest, on the hill just in front of the couple's feet. */
export function landing(k: number, n: number): { x: number; y: number; s: number; tilt: number } {
  const tilts = [-16, 13, -7, 18, -12];
  return { x: 548 + (k - (n - 1) / 2) * 80, y: 1452 + (k % 2 ? 14 : 0), s: 0.95, tilt: tilts[k % tilts.length] };
}

/** The couple: where each stands (feet), and the point where their hands meet. */
export const FIGURES = { left: { x: 470, ground: 1422 }, right: { x: 622, ground: 1410 }, hands: [562, 1274] as Pt } as const;

export const MOON = { x: 540, y: 1010, r: 300 } as const;

/* ------------------------------------------------------------------------------------------------ */
/* Cut edges. The look test wobbles every edge with an SVG turbulence filter, which is slow on a      */
/* phone over a full-screen layer. The same wobble is baked into the paths here, once, from a seed.   */
/* ------------------------------------------------------------------------------------------------ */

/** A smooth wobble of about ±2.5 units along an edge, like scissors that never quite run straight. */
function wobble(seed: string, amp = 1): (t: number) => number {
  const rand = mulberry32(hashString(seed));
  const waves = [
    { len: 67, a: 1.15 },
    { len: 31, a: 0.45 },
    { len: 15, a: 0.12 },
  ].map((w) => ({ ...w, ph: rand() * Math.PI * 2 }));
  return (t) => amp * waves.reduce((sum, w) => sum + w.a * Math.sin((t / w.len) * Math.PI * 2 + w.ph), 0);
}

/** The wobble around a closed outline `length` long, eased into its own start so the seam doesn't show. */
function closed(w: (t: number) => number, t: number, length: number): number {
  const from = length * 0.88;
  if (t <= from) return w(t);
  const b = (t - from) / (length - from);
  const e = b * b * (3 - 2 * b);
  return w(t) * (1 - e) + w(t - length) * e;
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const toPath = (pts: Pt[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${r1(x)} ${r1(y)}`).join("");

function quad(p0: Pt, c: Pt, p1: Pt, step = 12): Pt[] {
  const len = Math.hypot(c[0] - p0[0], c[1] - p0[1]) + Math.hypot(p1[0] - c[0], p1[1] - c[1]);
  const n = Math.max(4, Math.ceil(len / step));
  const out: Pt[] = [];
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    out.push([u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]);
  }
  return out;
}

/** Carry a curve on to more points, each bend leaving along the last one's tangent, so there is no kink. */
function carryOn(from: Pt, ctrl: Pt, targets: Pt[]): Pt[] {
  const out: Pt[] = [];
  let p = from;
  let c = ctrl;
  for (const q of targets) {
    const dx = p[0] - c[0];
    const dy = p[1] - c[1];
    const d = Math.hypot(dx, dy) || 1;
    const reach = Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.45;
    const next: Pt = [p[0] + (dx / d) * reach, p[1] + (dy / d) * reach];
    out.push(...quad(p, next, q));
    c = next;
    p = q;
  }
  return out;
}

/**
 * One hill: the look test's own curve (`M start Q ctrl end0 T end1 …`) across the picture, carried on
 * to the left and right over the rest of the stage.
 */
function hill(seed: string, start: Pt, ctrl: Pt, ends: Pt[], left: Pt[], right: Pt[]): string {
  const core: Pt[] = [start];
  let p = start;
  let c = ctrl;
  for (const e of ends) {
    core.push(...quad(p, c, e));
    c = [2 * e[0] - c[0], 2 * e[1] - c[1]];
    p = e;
  }
  // The control point the last T segment used is the reflection one step back.
  const lastCtrl: Pt = [2 * p[0] - c[0], 2 * p[1] - c[1]];
  const after = carryOn(p, lastCtrl, right);
  const before = carryOn(start, ctrl, left).reverse();
  const pts = [...before, ...core, ...after];
  const w = wobble(seed);
  const edge = pts.map(([x, y]) => [x, y + w(x)] as Pt);
  const x0 = edge[0][0];
  const x1 = edge[edge.length - 1][0];
  return `${toPath(edge)}L${r1(x1)} ${VB.h + 40}L${r1(x0)} ${VB.h + 40}Z`;
}

/** The four hills, back to front, as in the look test. */
export const HILLS: string[] = [
  hill("h1", [-20, 1250], [300, 1020], [[620, 1210], [1100, 1150]], [[-300, 1300], [-620, 1215], [-950, 1280], [-1300, 1190], [-1780, 1250]], [[1400, 1090], [1700, 1190], [2000, 1120], [2330, 1210], [2800, 1140]]),
  hill("h2", [-20, 1420], [260, 1260], [[560, 1380], [1100, 1330]], [[-330, 1460], [-680, 1380], [-1000, 1440], [-1300, 1370], [-1780, 1420]], [[1380, 1290], [1720, 1380], [2020, 1300], [2330, 1380], [2800, 1320]]),
  hill("h3", [-20, 1560], [300, 1420], [[640, 1540], [1100, 1500]], [[-320, 1595], [-660, 1530], [-990, 1590], [-1300, 1540], [-1780, 1585]], [[1380, 1460], [1700, 1550], [2010, 1480], [2330, 1560], [2800, 1500]]),
  hill("h4", [-20, 1740], [400, 1640], [[1100, 1720]], [[-400, 1770], [-800, 1720], [-1300, 1765], [-1780, 1730]], [[1500, 1740], [1900, 1700], [2330, 1745], [2800, 1760]]),
];

/** The moon, cut by hand: a circle whose edge drifts a little. */
export const MOON_PATH = (() => {
  const w = wobble("moon");
  const pts: Pt[] = [];
  const n = 220;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = MOON.r + closed(w, a * MOON.r, Math.PI * 2 * MOON.r);
    pts.push([MOON.x + Math.cos(a) * r, MOON.y + Math.sin(a) * r]);
  }
  return `${toPath(pts)}Z`;
})();

function cubic(p0: Pt, c1: Pt, c2: Pt, p1: Pt, n: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    out.push([
      u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p1[0],
      u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p1[1],
    ]);
  }
  return out;
}

/** The heart of the look test (`M0 30 C -45 -5 -32 -42 0 -18 C 32 -42 45 -5 0 30 Z`), cut a little differently each time. */
export function heartPath(seed: string, scale: number): string {
  const outline: Pt[] = [[0, 30], ...cubic([0, 30], [-45, -5], [-32, -42], [0, -18], 36), ...cubic([0, -18], [32, -42], [45, -5], [0, 30], 36)];
  outline.pop();
  // The wobble is in world units, so a big heart and a small one have the same scissors.
  const w = wobble(seed, 0.6 / scale);
  const along = [0];
  for (let i = 1; i <= outline.length; i++) {
    const [x, y] = outline[i % outline.length];
    const [px, py] = outline[i - 1];
    along.push(along[i - 1] + Math.hypot(x - px, y - py) * scale);
  }
  const length = along[outline.length];
  return `${toPath(
    outline.map(([x, y], i) => {
      const dx = x;
      const dy = y - 4;
      const d = Math.hypot(dx, dy) || 1;
      const off = closed(w, along[i], length);
      return [x + (dx / d) * off, y + (dy / d) * off] as Pt;
    }),
  )}Z`;
}
