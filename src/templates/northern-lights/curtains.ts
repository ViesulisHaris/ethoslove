import { mulberry32 } from "../_shared/random";

/**
 * The lights: every place the finger went is the foot of one tall, soft ray, and many of them side by
 * side are a curtain. They stay where they were drawn and never stop moving a little.
 */
export type Ray = { x: number; y: number; w: number; h: number; born: number; seed: number };

/** As many as are kept; the oldest go first. */
export const MOST = 460;
/** How far a finger has to have gone, in widths of the screen, before the sky is full. */
export const FULL = 2.7;

export function rayAt(x: number, y: number, born: number, rnd: () => number): Ray {
  return { x, y, w: 44 + rnd() * 46, h: 300 + rnd() * 250, born, seed: rnd() * 1000 };
}

/** The rays from one place to the next, `step` apart, the last of them at the end. */
export function rays(from: { x: number; y: number }, to: { x: number; y: number }, step: number, born: number, rnd: () => number): Ray[] {
  const d = Math.hypot(to.x - from.x, to.y - from.y);
  const n = Math.floor(d / step);
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / n;
    return rayAt(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t, born, rnd);
  });
}

/** How far apart the rays stand under a finger, on a sky `span` wide. */
export const apart = (span: number) => Math.max(6, span / 112);

/** A sweep across the sky from left to right, for a key, a tap or the editor's still picture: `n` picks which. */
export function sweep(n: number, x0: number, x1: number): { x: number; y: number }[] {
  const w = x1 - x0;
  const shapes = [
    (t: number) => 560 - 150 * Math.sin(t * 3.6 + 0.4) - 60 * t,
    (t: number) => 380 + 110 * Math.sin(t * 4.4 + 1.1),
    (t: number) => 640 - 190 * t + 50 * Math.sin(t * 7),
  ];
  const f = shapes[n % shapes.length];
  return Array.from({ length: 49 }, (_, i) => ({ x: x0 + 20 + ((w - 40) * i) / 48, y: f(i / 48) }));
}

/** The sky with three sweeps across it, as it looks when it is full. */
export function fullSky(x0: number, x1: number, seed: number): Ray[] {
  const rnd = mulberry32(seed);
  return [0, 1, 2].flatMap((n) => {
    const p = sweep(n, x0, x1);
    // The sweep is many short steps: what is left of one goes into the next, or a wide sky gets no rays at all.
    const out: Ray[] = [];
    let from = p[0];
    for (const q of p.slice(1)) {
      const add = rays(from, q, apart(x1 - x0), 0, rnd);
      if (!add.length) continue;
      out.push(...add);
      from = q;
    }
    return out;
  });
}

/** Smooth noise along a line, 0 to 1. */
export function drift(x: number): number {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  // It comes round again after 256, without a seam, so that the table below can.
  const at = (n: number) => mulberry32(((n & 255) * 374761393) ^ 0x5bd1e995)();
  return at(i) * (1 - u) + at(i + 1) * u;
}

/** The same, looked up: three of these are asked for every ray of every frame. Between two entries it is drawn straight: taken whole, a ray changed its light in steps. */
const TABLE = Array.from({ length: 1025 }, (_, i) => drift(i / 4));
export const wave = (x: number) => {
  const i = Math.floor(x * 4);
  const k = i & 1023;
  return TABLE[k] + (TABLE[k + 1] - TABLE[k]) * (x * 4 - i);
};

export const COLOURS = {
  green: ["rgba(214,255,226,0)", "rgba(190,255,214,.95)", "rgba(76,255,164,.85)", "rgba(28,214,160,.5)", "rgba(110,84,232,.3)", "rgba(150,60,220,0)"],
  rose: ["rgba(255,226,236,0)", "rgba(255,206,224,.95)", "rgba(255,112,170,.82)", "rgba(226,72,176,.5)", "rgba(116,84,240,.32)", "rgba(80,80,230,0)"],
  blue: ["rgba(214,246,255,0)", "rgba(190,242,255,.95)", "rgba(74,208,255,.82)", "rgba(48,140,250,.5)", "rgba(96,84,240,.32)", "rgba(120,60,220,0)"],
} as const;

/** One ray's picture: bright along its foot, gone at its top, soft at both sides. */
export function rayPicture(colours: readonly string[]): HTMLCanvasElement {
  const c = Object.assign(document.createElement("canvas"), { width: 32, height: 256 });
  const g = c.getContext("2d");
  if (!g) return c;
  const up = g.createLinearGradient(0, 256, 0, 0);
  [0, 0.085, 0.2, 0.42, 0.7, 1].forEach((t, i) => up.addColorStop(t, colours[i]));
  g.fillStyle = up;
  g.fillRect(0, 0, 32, 256);
  g.globalCompositeOperation = "destination-in";
  const across = g.createLinearGradient(0, 0, 32, 0);
  for (let i = 0; i <= 8; i++) across.addColorStop(i / 8, `rgba(0,0,0,${Math.exp(-(((i - 4) / 1.75) ** 2)).toFixed(3)})`);
  g.fillStyle = across;
  g.fillRect(0, 0, 32, 256);
  return c;
}
