import { mulberry32 } from "../_shared/random";
import { clamp, lerp } from "../_shared/scene/fit";
import type { P2 } from "../_shared/scene/stage";

/** Where the jar's mouth is, and the room inside it, in the picture's pixels. */
export const MOUTH: P2 = { x: 1178, y: 806 };
export const INSIDE = { x: 1178, y: 1010, rx: 84, ry: 104 } as const;
/** Around which place in the meadow each of the six keeps, how far away it seems, and its own clock. */
export const HAUNTS: readonly (P2 & { readonly far: number; readonly o: number })[] = [
  { x: 968, y: 700, far: 0.9, o: 0 },
  { x: 1432, y: 760, far: 1, o: 2.1 },
  { x: 930, y: 960, far: 1.1, o: 4.4 },
  { x: 1212, y: 612, far: 0.8, o: 6.2 },
  { x: 1470, y: 1010, far: 1.12, o: 8.7 },
  { x: 948, y: 1240, far: 1.25, o: 11.3 },
];

/** Where one of them is at a time (seconds): never still, never far, never the same way twice in a row. */
export function wander(i: number, t: number): P2 {
  const h = HAUNTS[i];
  const s = t + h.o;
  return {
    x: h.x + 46 * Math.sin(s * 0.53) + 24 * Math.sin(s * 1.27 + 1) + 9 * Math.sin(s * 3.1),
    y: h.y + 34 * Math.sin(s * 0.71 + 2) + 20 * Math.sin(s * 1.6) + 7 * Math.sin(s * 3.7 + 1),
  };
}
/** The same in the jar, all of them round and round each other. */
export function circling(i: number, t: number): P2 {
  const s = t * (0.55 + i * 0.07) + i * 1.9;
  return { x: INSIDE.x + INSIDE.rx * Math.sin(s * 1.3 + i) * Math.cos(s * 0.31), y: INSIDE.y + INSIDE.ry * Math.sin(s + i * 2.2) };
}
/** How brightly one shines: it swells, holds and goes low, but never quite out while it can be caught. */
export function shine(i: number, t: number): number {
  const s = Math.sin(t * (1.15 + (i % 5) * 0.13) + i * 2.4);
  return 0.55 + 0.45 * clamp(0.5 + s * 1.1, 0, 1);
}

/** Far ones along the trees, that nobody catches. */
export function others(seed: number, count = 22) {
  const rnd = mulberry32(seed);
  return Array.from({ length: count }, () => ({ x: rnd() * 2400, y: 650 + rnd() * 330, r: 3 + rnd() * 4, o: rnd() * 40, w: 0.5 + rnd() * 0.7 }));
}

export type Star = { readonly x: number; readonly y: number; readonly delay: number; readonly bend: number; readonly o: number };
export type Written = { readonly stars: readonly Star[]; /** How far apart they are: how big each is drawn. */ readonly gap: number };
/** The sky a name is written in: its middle, and the most it may take. */
export const SKY = { x: 1200, y: 330, w: 640, h: 270 } as const;
/** Seconds one takes from the jar to its place, and the last of them to set off. */
export const RISE = { each: 2.1, spread: 1.5 } as const;

/**
 * Picks places out of drawn letters (`ink`: is there ink at x, y?) so that no two are nearer than
 * `gap`, the middle of the stroke before its edges: one line of lights where the pen went. In the
 * coordinates of the drawing.
 */
export function pick(ink: (x: number, y: number) => boolean, w: number, h: number, gap: number, seed: number): P2[] {
  const rnd = mulberry32(seed);
  const spots: (P2 & { deep: number })[] = [];
  const reach = Math.ceil(gap * 1.5);
  const run = (x: number, y: number, dx: number, dy: number) => {
    let i = 1;
    while (i < reach && ink(x + dx * i, y + dy * i)) i++;
    return i;
  };
  for (let y = 0; y < h; y += 2)
    for (let x = 0; x < w; x += 2) {
      if (!ink(x, y)) continue;
      const deep = Math.min(...[[1, 0], [0, 1], [1, 1], [1, -1]].map(([dx, dy]) => Math.min(run(x, y, dx, dy), run(x, y, -dx, -dy)) * Math.hypot(dx, dy)));
      spots.push({ x, y, deep: Math.round(deep) });
    }
  for (let i = spots.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [spots[i], spots[j]] = [spots[j], spots[i]];
  }
  spots.sort((a, b) => b.deep - a.deep);
  const size = gap / Math.SQRT2;
  const grid = new Map<string, P2>();
  const out: P2[] = [];
  for (const p of spots) {
    const gx = Math.floor(p.x / size);
    const gy = Math.floor(p.y / size);
    let free = true;
    for (let dy = -2; dy <= 2 && free; dy++)
      for (let dx = -2; dx <= 2 && free; dx++) {
        const q = grid.get(`${gx + dx},${gy + dy}`);
        if (q && Math.hypot(q.x - p.x, q.y - p.y) < gap) free = false;
      }
    if (!free) continue;
    grid.set(`${gx},${gy}`, p);
    out.push({ x: p.x, y: p.y });
  }
  return out;
}

/** A name, written in lights across the sky, or null where nothing can be drawn. */
export function write(name: string, family: string, seed: number): Written | null {
  const canvas = document.createElement("canvas");
  const g = canvas.getContext("2d", { willReadFrequently: true });
  if (!g) return null;
  const font = (px: number) => `400 ${px}px ${family}`;
  g.font = font(200);
  const wide = Math.max(1, g.measureText(name).width);
  const px = Math.min(300, (200 * SKY.w) / wide);
  const h = Math.ceil(px * 1.7);
  const w = Math.ceil((wide * px) / 200 + px * 0.5);
  canvas.width = w;
  canvas.height = h;
  g.font = font(px);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#000";
  g.fillText(name, w / 2, h / 2);
  const data = g.getImageData(0, 0, w, h).data;
  const gap = clamp(px * 0.066, 6, 17);
  const at = pick((x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 120, w, h, gap, seed);
  if (!at.length) return null;
  const rnd = mulberry32(seed + 1);
  const top = Math.min(...at.map((p) => p.y));
  const foot = Math.max(...at.map((p) => p.y));
  const stars = at.map((p) => ({ x: SKY.x - w / 2 + p.x, y: SKY.y + p.y - (top + foot) / 2, delay: (p.x / w) * RISE.spread * 0.7 + rnd() * RISE.spread * 0.3, bend: (rnd() - 0.5) * 2, o: rnd() * 20 }));
  return { stars, gap };
}

/** One light on its way from the jar to its place in the name, `u` from 0 to 1. */
export function rising(s: Star, u: number, t: number): P2 {
  const e = u * u * (3 - 2 * u);
  const cx = MOUTH.x + s.bend * 330;
  const cy = lerp(MOUTH.y, s.y, 0.55) + 40 * Math.sin(s.o);
  const a = (1 - e) ** 2;
  const b = 2 * e * (1 - e);
  const c = e * e;
  const loose = 1.6 + (1 - e) * 16;
  return { x: a * MOUTH.x + b * cx + c * s.x + loose * Math.sin(t * 1.3 + s.o), y: a * MOUTH.y + b * cy + c * s.y + loose * Math.cos(t * 1.1 + s.o * 1.7) };
}
