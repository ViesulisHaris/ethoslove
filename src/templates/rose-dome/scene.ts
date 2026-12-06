import { hashString, mulberry32 } from "../_shared/random";
import { CUTOUTS, FRAME, FRAMES, META, src } from "./art-map";

/** The glass lifting, one photograph a step; the last is the room with the glass gone. */
export const LIFT = FRAMES.filter((n) => n.startsWith("lift-"));
const STEPS = LIFT.length - 1;
/** The photograph with the glass gone. */
export const GONE = LIFT[STEPS];

/**
 * Where things are in the photograph, in its own pixels (FRAME.w × FRAME.h), and the maths of the
 * lift and the petals. Kept out of the component so a test can hold the petals to the base.
 */

const pt = (name: string): [number, number] => {
  const p = (META[GONE]?.[name] ?? [0, 0]) as [number, number];
  return [p[0] * FRAME.w, p[1] * FRAME.h];
};

/** The middle of the flower: where the petals leave from. The render's own point sits on the cup, a little low. */
export const HEAD: [number, number] = (() => {
  const [x, y] = pt("head");
  return [x + 12, y - 30];
})();

/** A box as [left, top, width, height] in frame pixels. */
export type Box = readonly [number, number, number, number];

/** The candle and its saucer, with room round them for a thumb. Measured on the picture: flame at about (98, 985). */
export const CANDLE_HIT: Box = [0, 880, 250, 395];
/** The flame itself, for the glow that says "here". */
export const FLAME: [number, number] = [98, 985];
/** The glass dome resting on its base, knob to rim. */
export const DOME_HIT: Box = [280, 560, 443, 690];
/** The flower head, generously. */
export const ROSE_HIT: Box = [430, 670, 260, 240];

/** The top of the wooden base, an ellipse seen from the front: centre and half-widths. */
export const PLINTH_TOP = { cx: 490, cy: 1157, rx: 214, ry: 30 } as const;
/** The stem stands here; nothing lands on it. */
export const STEM: [number, number] = [470, 1146];
/** The strip of table between the saucer and the base, low in the frame. */
export const TABLE_SPOT = { x0: 212, x1: 246, y0: 1246, y1: 1262 } as const;
/** Where the candle and its saucer are: no petal lands here. */
export const CANDLE_BODY: Box = [0, 950, 205, 290];

/** The glass travels this share of the stage's height under a finger, from resting to almost out. */
export const DRAG_TRAVEL = 0.45;
/** Let go above this and the glass carries on up and out; below it, it settles back. */
export const RELEASE_AT = 0.55;
/** How far a finger can scrub: up to the last frame with the glass still in it. */
export const DRAG_MAX = (STEPS - 1) / STEPS;

/** The tap's lift: starts slowly, as a heavy glass would, and slows again at the top. */
export function liftEase(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/** The lift's position (0 resting, 1 gone) under a finger that started at `y0` with the glass at `from`. */
export function dragTo(from: number, y0: number, y: number, stageHeight: number): number {
  const travel = Math.max(1, stageHeight * DRAG_TRAVEL);
  return Math.min(DRAG_MAX, Math.max(0, from + (y0 - y) / travel));
}

/** Which two lift photographs show, and how far the upper one has faded in. `pos` is 0…1 over the lift photographs. */
export function framePair(pos: number, last = STEPS): { lower: number; frac: number } {
  const p = Math.min(1, Math.max(0, pos)) * last;
  const lower = Math.min(last - 1, Math.floor(p));
  return { lower, frac: p - lower };
}

export const PETALS = ["petal-0", "petal-1", "petal-2", "petal-3"] as const;

export type Petal = {
  name: (typeof PETALS)[number];
  w: number;
  h: number;
  /** Where its middle comes to rest, the angle it lies at and how flat it looks lying down. */
  land: { x: number; y: number; rot: number; flat: number; scale: number };
  /** Keyframes from the flower to the landing, in frame pixels and degrees. */
  path: { x: number[]; y: number[]; rotate: number[]; times: number[] };
  delay: number;
  duration: number;
};

const inside = (x: number, y: number, b: Box) => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3];

/** The four petals for this pair of names: same spots on every screen and every replay. */
export function petalsFor(seed: string): Petal[] {
  const rand = mulberry32(hashString(`${seed}|rose-dome`));
  // At most one goes over the edge onto the table, and not always.
  const toTable = rand() < 0.6 ? Math.floor(rand() * PETALS.length) : -1;
  const placed: { x: number; y: number }[] = [];
  return PETALS.map((name, i) => {
    const box = CUTOUTS[name] ?? [0, 0, 0.09, 0.068];
    const w = box[2] * FRAME.w;
    const h = box[3] * FRAME.h;
    let x = 0;
    let y = 0;
    if (i === toTable) {
      x = TABLE_SPOT.x0 + rand() * (TABLE_SPOT.x1 - TABLE_SPOT.x0);
      y = TABLE_SPOT.y0 + rand() * (TABLE_SPOT.y1 - TABLE_SPOT.y0);
    } else {
      // Somewhere on the top of the base, clear of the stem and of the petals already down.
      for (let tries = 0; tries < 40; tries++) {
        const a = rand() * Math.PI * 2;
        const r = Math.sqrt(rand());
        x = PLINTH_TOP.cx + Math.cos(a) * r * PLINTH_TOP.rx * 0.72;
        y = PLINTH_TOP.cy + Math.sin(a) * r * PLINTH_TOP.ry * 0.62;
        const clearStem = Math.abs(x - STEM[0]) > 46;
        const clearOthers = placed.every((p) => Math.hypot(p.x - x, (p.y - y) * 3) > 62);
        if (clearStem && clearOthers && !inside(x, y, CANDLE_BODY)) break;
      }
    }
    placed.push({ x, y });
    const rot = -70 + rand() * 140;
    const land = { x, y, rot, flat: 0.5 + rand() * 0.12, scale: i === toTable ? 0.82 : 0.9 };

    // The fall: from the flower down to the landing, swaying side to side less as it nears the base, turning as it goes.
    const sx = HEAD[0] - 28 + rand() * 56;
    const sy = HEAD[1] + 10 + rand() * 30;
    const sway = 26 + rand() * 22;
    const phase = rand() * Math.PI * 2;
    const turns = (rand() < 0.5 ? -1 : 1) * (150 + rand() * 160);
    const steps = 9;
    const xs: number[] = [];
    const ys: number[] = [];
    const rs: number[] = [];
    const times: number[] = [];
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      // Falls slowly at first, then at a steady drift: air holds a petal.
      const fall = t < 0.2 ? (t / 0.2) ** 2 * 0.12 : 0.12 + ((t - 0.2) / 0.8) * 0.88;
      const side = Math.sin(phase + t * Math.PI * 2.6) * sway * (1 - t) * Math.min(1, t * 4);
      xs.push(sx + (x - sx) * fall + side);
      ys.push(sy + (y - sy) * fall);
      rs.push(rot - turns * (1 - t) + Math.sin(phase + t * 9) * 18 * (1 - t));
      times.push(t);
    }
    return { name, w, h, land, path: { x: xs, y: ys, rotate: rs, times }, delay: 0.15 + i * 0.62 + rand() * 0.18, duration: 2.1 + rand() * 0.4 };
  });
}

/** Everything the scene shows (0.8 MB): fetched behind the loading screen and decoded before the room appears. */
export const ROSE_ART = ["dark", ...LIFT, ...PETALS].map(src);
