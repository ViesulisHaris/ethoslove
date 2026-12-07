import { hashString, mulberry32 } from "../_shared/random";
import { RENDER_LAG_S } from "../_shared/night/sound-math";
import { CUTOUTS, FRAME, FRAMES, META, src } from "./art-map";
import { project, squareToQuad, type Quad } from "./homography";

/**
 * The jar, worked out away from the component: which picture shows for how many notes are left, where the standing roll
 * and the sheet are, the pull, the opening film and the putting down, how big the words are written, and the order the
 * notes come out in. Every place is a fraction of the frame (x of its width, y of its height), so the final renders,
 * twice the size of the preview pass, drop in without a number here changing.
 */

/** The most rolls the jar has pictures for. */
export const MOST = 25;

/** A box as [left, top, width, height], fractions of the frame. */
export type Box = readonly [number, number, number, number];
export type Xy = readonly [number, number];

const two = (n: number) => String(n).padStart(2, "0");
const JAR = (FRAMES as readonly string[]).filter((n) => /^jar-[su]\d\d$/.test(n));

/**
 * A jar picture by kind and count, or, while a render has not come in yet, the nearest of the same kind with fewer rolls
 * (then more): never a missing picture.
 */
export function jarName(kind: "s" | "u", rolls: number): string {
  const want = Math.max(0, Math.min(MOST - 1, Math.round(rolls)));
  for (let d = 0; d < MOST; d++) {
    for (const k of [want - d, want + d]) {
      const name = `jar-${kind}${two(k)}`;
      if (k >= 0 && k < MOST && JAR.includes(name)) return name;
    }
  }
  return JAR[0] ?? `jar-${kind}${two(want)}`;
}

/** The most rolls one note is drawn as. A jar of three notes is not drawn brim-full. */
export const ROLLS_A_NOTE = 4;

/**
 * How many rolls lie in the glass while `inJar` of the gift's `total` notes are still in the jar (one of them stands
 * in its mouth and is not counted here).
 *
 * A roll a note was the first rule, and with eight notes the pile did not look any smaller for the first three taken:
 * the rolls that went were behind the others (the owner, 7 Dec 2026: "they're the same amount, and it goes down only
 * at the end"). So the jar starts as full as the notes can make it and every note taken lowers it by the same share,
 * down to nothing lying when only the standing one is left. Twenty-five notes are still a roll each.
 */
export function lying(inJar: number, total: number): number {
  const all = Math.max(0, Math.min(MOST, Math.round(total)) - 1);
  const left = Math.max(0, Math.min(all, Math.round(inJar) - 1));
  if (all === 0) return 0;
  const share = Math.max(1, Math.min(ROLLS_A_NOTE, (MOST - 1) / all));
  return Math.min(MOST - 1, Math.round(left * share));
}

/** The jar at rest with `inJar` of its `total` notes still in it: one stands in the mouth, the rest lie in the glass. Empty, the bare jar. */
export const restFrame = (inJar: number, total: number) =>
  inJar > 0 ? jarName("u", lying(inJar, total)) : jarName("s", 0);
/** The jar while its standing roll is in a hand: the same rolls lying, nothing in the mouth (the roll is the cut-out). */
export const pulledFrame = (inJar: number, total: number) => jarName("s", lying(inJar, total));

/** The anchors, the same on every jar picture. */
const ANCHOR = (META[JAR[0] ?? "jar-s00"] ?? {}) as Record<string, Xy | undefined>;
const at = (name: string, fallback: Xy): Xy => ANCHOR[name] ?? fallback;
export const FLAME = at("flame", [0.144, 0.66]);
export const MOUTH = at("mouth", [0.673, 0.511]);
export const ROLL_TOP = at("rollTop", [0.735, 0.473]);
export const ROLL_FOOT = at("rollFoot", [0.678, 0.588]);
export const JAR_LEFT = at("jarLeft", [0.489, 0.74]);
export const JAR_RIGHT = at("jarRight", [0.86, 0.743]);

/** The standing roll's cut-out: its box in the frame. */
export const ROLL: Box = CUTOUTS.roll ?? [0.639, 0.46, 0.141, 0.142];
/** How far the standing roll leans from upright, in degrees (its top to the right). */
export const LEAN =
  (Math.atan2((ROLL_TOP[0] - ROLL_FOOT[0]) * FRAME.w, (ROLL_FOOT[1] - ROLL_TOP[1]) * FRAME.h) *
    180) /
  Math.PI;
/** The roll's length and thickness, in frame widths. */
const ROLL_LEN =
  Math.hypot((ROLL_TOP[0] - ROLL_FOOT[0]) * FRAME.w, (ROLL_FOOT[1] - ROLL_TOP[1]) * FRAME.h) /
  FRAME.w;
const ROLL_THICK =
  Math.max(
    0.02,
    (ROLL[2] * FRAME.w - Math.abs(ROLL_TOP[0] - ROLL_FOOT[0]) * FRAME.w) *
      Math.cos((LEAN * Math.PI) / 180),
  ) / FRAME.w;

/** Where a finger pulls the roll: the roll, the mouth round it, and room for a thumb. */
export const ROLL_HIT: Box = (() => {
  const w = Math.max(ROLL[2] * 1.9, 0.26);
  const top = ROLL[1] - ROLL[3] * 0.45;
  const foot = Math.max(ROLL[1] + ROLL[3], MOUTH[1] + 0.06);
  return [ROLL[0] + ROLL[2] / 2 - w / 2, top, w, foot - top];
})();

/** The unrolling sheet: its sixteen cut-outs, from the roll alone across the top to the open sheet. */
export const UNROLL = Object.keys(CUTOUTS)
  .filter((n) => /^unroll-\d\d$/.test(n))
  .sort();
export const LAST_STEP = UNROLL.length - 1;
export const OPEN = UNROLL[LAST_STEP] ?? "unroll-15";
const metaOf = (name: string) =>
  (META[name] ?? {}) as { text?: [number, number][]; rollAt?: [number, number] };

/** Where the words go on the open sheet, clockwise from the top left: the same on every step. */
export const TEXT: Quad = (() => {
  const q = metaOf(OPEN).text;
  if (q && q.length === 4)
    return [q[0], q[1], q[2], q[3]].map((p) => [p[0], p[1]] as const) as unknown as Quad;
  return [
    [0.156, 0.148],
    [0.844, 0.148],
    [0.858, 0.763],
    [0.142, 0.763],
  ];
})();
/** The writing area as a plain box of frame pixels, before it is laid onto the quad: its top edge and its left edge. */
export const TEXT_W = Math.hypot(
  (TEXT[1][0] - TEXT[0][0]) * FRAME.w,
  (TEXT[1][1] - TEXT[0][1]) * FRAME.h,
);
export const TEXT_H = Math.hypot(
  (TEXT[3][0] - TEXT[0][0]) * FRAME.w,
  (TEXT[3][1] - TEXT[0][1]) * FRAME.h,
);
/** The quad in frame pixels. */
export const TEXT_PX: Quad = TEXT.map(
  ([x, y]) => [x * FRAME.w, y * FRAME.h] as const,
) as unknown as Quad;

const ROLL_AT = UNROLL.map(
  (n) => metaOf(n).rollAt?.[1] ?? 0.09 + (0.75 * UNROLL.indexOf(n)) / Math.max(1, LAST_STEP),
);
/** How far the rolled-up paper reaches over the line its middle is on: the words show only above it. */
export const ROLL_RADIUS = (CUTOUTS[UNROLL[0] ?? ""]?.[3] ?? 0.118) * 0.36;

/** Where the roll's middle is at a point of the unrolling (a step, or between two), as a fraction of the frame's height. */
export function rollAt(step: number): number {
  const p = Math.max(0, Math.min(LAST_STEP, step));
  const lo = Math.floor(p);
  const hi = Math.min(LAST_STEP, lo + 1);
  return ROLL_AT[lo] + (ROLL_AT[hi] - ROLL_AT[lo]) * (p - lo);
}

/** Down to where the words show at a point of the unrolling: above the roll, never below the open sheet's foot. */
export const revealTo = (step: number) => rollAt(step) - ROLL_RADIUS;

/** The first step at which the paper hangs past the standing roll: from then the jar under it can change unseen. */
export const COVER_STEP = (() => {
  const foot = ROLL[1] + ROLL[3];
  const k = ROLL_AT.findIndex((y) => y - ROLL_RADIUS > foot);
  return k < 0 ? LAST_STEP : k;
})();

/**
 * Which cut-out shows at a point of the unrolling: the nearest. Two laid one over the other, half faded, showed two
 * rolls, one a little under the other; at sixteen steps in two thirds of a second the nearest alone runs as film does.
 */
export const stepAt = (step: number) => Math.max(0, Math.min(LAST_STEP, Math.round(step)));

/* ------------------------------------------------------------------------------------------------
 * How far the sheet unrolls: only as far as its words need. A short note on a full-length sheet left most of the paper
 * empty; the rest stays rolled at the foot of what is written.
 * ---------------------------------------------------------------------------------------------- */

/** The fewest steps a sheet unrolls, so it still reads as a note opened and not a roll barely started. */
export const LEAST_STOP = Math.min(6, LAST_STEP);
/** The gap left between the last word and the roll's top edge, as a share of the frame's height. */
export const FOOT_CLEAR = 0.022;

const TEXT_MAP = squareToQuad(TEXT);
/**
 * Where the foot of the written content lies on the frame (a fraction of its height), given how far down the writing box it
 * reaches (`v`, 0 at the box's top, 1 at its foot). The box is laid on the quad in perspective, so both its corners are
 * asked and the lower taken.
 */
export function footOf(v: number): number {
  const t = Math.max(0, Math.min(1, v));
  return Math.max(project(TEXT_MAP, 0, t)[1], project(TEXT_MAP, 1, t)[1]);
}

/**
 * The step the unrolling stops at for content reaching `v` down the writing box: the first, from `LEAST_STOP` on, whose
 * roll's top edge (where the words stop showing) clears the content's foot by `FOOT_CLEAR`; the last step if none does.
 * Unknown (not yet measured) is the last step: a sheet never stops short over words it has not measured.
 */
export function stopStep(v: number | null | undefined): number {
  if (v == null || !Number.isFinite(v)) return LAST_STEP;
  const need = footOf(v) + FOOT_CLEAR;
  for (let k = LEAST_STOP; k <= LAST_STEP; k++) if (revealTo(k) >= need) return k;
  return LAST_STEP;
}

/** Where the paper ends at step `k`, as a share of that step's cut-out's height from its top: the roll's top edge. */
export function paperFoot(k: number): number {
  const box = CUTOUTS[UNROLL[stepAt(k)] ?? ""];
  if (!box) return 1;
  return Math.max(0, Math.min(1, (revealTo(stepAt(k)) - box[1]) / box[3]));
}

/* ------------------------------------------------------------------------------------------------
 * The pull: the roll follows a finger, mostly upward, lagging and leaning a little, as paper does.
 * ---------------------------------------------------------------------------------------------- */

/** Pulled this share of the stage's height clear of where it stood, it is out of the jar. */
export const PULL_CLEAR = 0.12;
/** Let go moving up at least this fast (stage heights a second), it is out too: a flick. */
export const FLICK = 0.9;
/** A finger has to move this far (px) before a press is a drag and not a tap. */
export const SLOP = 6;

/** Where the roll is: an offset from where it stands (fractions of the stage, y down) and a lean in degrees. */
export type Held = { x: number; y: number; rot: number };
export const RESTING: Held = { x: 0, y: 0, rot: 0 };

/** Where the roll goes under a finger that has moved `dx`, `dy` (fractions of the stage's width and height, y down). */
export function follow(dx: number, dy: number): Held {
  // up as far as the finger goes, down only a hair (it is standing on the rolls under it)
  const y = Math.max(-0.7, Math.min(0.012, dy));
  // sideways a little, and less while it is still in the glass
  const free = Math.min(1, Math.max(0, -y / PULL_CLEAR));
  const x = Math.max(-0.2, Math.min(0.2, dx * (0.18 + 0.4 * free)));
  const rot = Math.max(-10, Math.min(10, dx * 70 * (0.3 + 0.7 * free)));
  return { x, y, rot };
}

/** One step of the roll catching up with the finger: a third of the way each frame, so it trails as paper does. */
export function lag(now: Held, target: Held, k = 0.34): Held {
  return {
    x: now.x + (target.x - now.x) * k,
    y: now.y + (target.y - now.y) * k,
    rot: now.rot + (target.rot - now.rot) * k,
  };
}

/** Let go: out of the jar (the note opens) or back into its mouth. `speed` is upward, in stage heights a second. */
export function released(held: Held, speed: number): "out" | "back" {
  return -held.y >= PULL_CLEAR || (speed >= FLICK && -held.y > 0.02) ? "out" : "back";
}

/* ------------------------------------------------------------------------------------------------
 * The opening film (about 1.1 s): the roll flies to the top of the stage turning level and growing, becomes the
 * first cut-out of the sheet, and the sheet unrolls downward.
 * ---------------------------------------------------------------------------------------------- */

export const FILM_MS = 1100;
/** The share of the film that is the flight; the rest is the unrolling. */
export const FLY = 0.38;
/** The share of the flight in which the roll travels, turns and grows; then it is level, full size and still. */
const ARRIVE = 0.78;
/** The share of the flight over which the roll gives way to the sheet's own first picture: only once it has arrived. */
const SWAP = [0.8, 1] as const;

/** The first cut-out of the sheet: the roll lying level across the top. */
const ROLLED: Box = CUTOUTS[UNROLL[0] ?? ""] ?? [0.065, 0.03, 0.87, 0.118];
/** How big the flying roll ends, against its size in the jar, and how narrow the level roll starts against its own picture. */
const GROW = (0.62 * ROLLED[2]) / Math.max(0.01, ROLL_LEN);
const SHEET_FROM = {
  x: 0.62,
  y: Math.min(1, (ROLL_THICK * GROW * FRAME.w) / Math.max(1, ROLLED[3] * FRAME.h)),
};
/** The level the roll turns to: its axis across the frame. */
const LEVEL = -(90 - LEAN);

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** The unrolling's own pace: gathers speed, then slows as the last of the paper comes off the roll. */
export const unrollEase = (t: number) => {
  const x = clamp01(t);
  return x < 0.45 ? 0.5 * (x / 0.45) ** 2 : 0.5 + 0.5 * (1 - (1 - (x - 0.45) / 0.55) ** 2);
};

/** What the film draws at `t` (0…1): the flying roll (frame fractions of its middle's offset, degrees, scale), the sheet, the veil. */
export type FilmFrame = {
  roll: { dx: number; dy: number; rot: number; scale: number; opacity: number } | null;
  sheet: { step: number; sx: number; sy: number; opacity: number };
  veil: number;
};

/** The roll's middle as it stands in the jar, in frame fractions. */
const ROLL_MID: Xy = [ROLL[0] + ROLL[2] / 2, ROLL[1] + ROLL[3] / 2];
const ROLLED_MID: Xy = [ROLLED[0] + ROLLED[2] / 2, ROLLED[1] + ROLLED[3] / 2];

/**
 * The opening at `t`. `from` is where a finger left the roll, as an offset of the stage, which is the frame (the stage
 * keeps the frame's shape).
 */
export function opening(t: number, from: Held = RESTING, stop: number = LAST_STEP): FilmFrame {
  const x = clamp01(t);
  const veil = 0.55 * easeOut(clamp01(x / 0.5));
  if (x < FLY) {
    const f = x / FLY;
    const g = clamp01(f / ARRIVE);
    const e = ease(g);
    const start: Xy = [ROLL_MID[0] + from.x, ROLL_MID[1] + from.y];
    // a little arc: it rises first, then swings across to the middle
    const dx = mix(start[0], ROLLED_MID[0], ease(clamp01((g - 0.08) / 0.92))) - ROLL_MID[0];
    const dy = mix(start[1], ROLLED_MID[1], e) - ROLL_MID[1] - Math.sin(g * Math.PI) * 0.03;
    const swap = clamp01((f - SWAP[0]) / (SWAP[1] - SWAP[0]));
    return {
      roll: { dx, dy, rot: mix(from.rot, LEVEL, e), scale: mix(1, GROW, e), opacity: 1 - swap },
      sheet: {
        step: 0,
        sx: mix(SHEET_FROM.x, 1, swap),
        sy: mix(SHEET_FROM.y, 1, swap),
        opacity: swap,
      },
      veil,
    };
  }
  const u = (x - FLY) / (1 - FLY);
  return { roll: null, sheet: { step: unrollEase(u) * stop, sx: 1, sy: 1, opacity: 1 }, veil };
}

/** When the unrolling is quickest, in seconds from the film's start: where its rustle is loudest. */
export const UNROLL_FASTEST_S = (() => {
  let best = 0;
  let at = 0;
  for (let k = 1; k <= 400; k++) {
    const t = FLY + ((1 - FLY) * k) / 400;
    const v = opening(t).sheet.step - opening(t - (1 - FLY) / 400).sheet.step;
    if (v > best) {
      best = v;
      at = t;
    }
  }
  return (at * FILM_MS) / 1000;
})();

/** The sounds of the opening, from the moment the roll leaves the glass: when each starts and how long it runs (seconds). */
export const OPEN_CUES = {
  /** paper leaving the glass, with the flight */
  leave: { delay: RENDER_LAG_S, ms: Math.round(FILM_MS * FLY) },
  /** the unrolling: its rustle runs from where the paper starts to come off the roll, through its quickest moment, to the end */
  unroll: { delay: RENDER_LAG_S + (FILM_MS * FLY) / 1000, ms: Math.round(FILM_MS * (1 - FLY)) },
} as const;

/** Putting it down: the sheet rolls back up quickly, then leaves downward. */
export const CLOSE_MS = 760;
const ROLL_UP = 0.55;
export function closing(t: number, stop: number = LAST_STEP): FilmFrame & { drop: number } {
  const x = clamp01(t);
  if (x < ROLL_UP) {
    const f = x / ROLL_UP;
    return {
      roll: null,
      sheet: { step: (1 - easeOut(f)) * stop, sx: 1, sy: 1, opacity: 1 },
      veil: 0.55,
      drop: 0,
    };
  }
  const f = (x - ROLL_UP) / (1 - ROLL_UP);
  // it falls, gathering speed, out of the foot of the picture; it fades only at the very last, so it never hangs there as a ghost
  return {
    roll: null,
    sheet: { step: 0, sx: 1, sy: 1, opacity: 1 - clamp01((f - 0.75) / 0.25) },
    veil: 0.55 * (1 - easeOut(f)),
    drop: f ** 1.7,
  };
}
/** How far the rolled-up sheet falls as it leaves, as a share of the frame's height: past the foot of the picture. */
export const DROP = 1.02;
/** How far into its fall (the `drop` of `closing`) the rolled-up sheet passes over the jar's mouth: a sheet that stopped short
 * never hid the mouth, so the next roll stands up there only behind the falling one. */
export const DROP_OVER_MOUTH = (ROLL_MID[1] - ROLLED_MID[1]) / DROP;

/**
 * On a short screen (a phone on its side) the open sheet is held closer: it grows from its top until it all but fills the
 * picture's height, as far as it unrolls. `stageHeight` in px; the answer is the scale and the lift (frame heights).
 */
const OPEN_BOX: Box = CUTOUTS[OPEN] ?? [0.061, 0.072, 0.876, 0.797];
export const SHEET_TOP = OPEN_BOX[1];
const CLOSER_TOP = 0.012;
const CLOSER_MOST = (0.988 - CLOSER_TOP) / OPEN_BOX[3];
export function closer(
  stageHeight: number,
  step: number,
  stop: number = LAST_STEP,
): { k: number; lift: number } {
  // held only as close as the paper that is out needs: a sheet stopped short is not blown up past the picture
  const most = Math.min(
    CLOSER_MOST,
    (0.988 - CLOSER_TOP) / Math.max(0.05, revealTo(stop) + ROLL_RADIUS * 2 - SHEET_TOP),
  );
  const z =
    Math.max(0, Math.min(1, (640 - stageHeight) / 220)) *
    Math.max(0, Math.min(1, step / Math.max(1, stop)));
  return { k: 1 + (most - 1) * z, lift: (SHEET_TOP - CLOSER_TOP) * z };
}

/** A dropped roll settling back into the mouth: how long. */
export const SETTLE_MS = 260;

/* ------------------------------------------------------------------------------------------------
 * The words on the sheet.
 * ---------------------------------------------------------------------------------------------- */

/** The note's sizes, as fractions of the frame's width, largest first: a size for its length, then smaller if it does not fit. */
export const NOTE_SIZES = [0.074, 0.066, 0.059, 0.053, 0.047, 0.042, 0.037, 0.033, 0.029] as const;
/** The first size a note of `length` letters is tried at; a photo above it takes room, so a step smaller. */
export function noteStep(length: number, photo: boolean): number {
  const k = length <= 50 ? 0 : length <= 90 ? 1 : length <= 130 ? 2 : 3;
  return Math.min(NOTE_SIZES.length - 1, k + (photo ? 1 : 0));
}
/** The name's size against the note's: bigger, a signature, and smaller for a long one. */
export function nameSize(noteSize: number, length: number): number {
  return noteSize * (length > 16 ? 1.05 : length > 10 ? 1.2 : 1.35);
}

/** Each person's hand, a little their own: a lean and a size, from their note's key, the same on every screen. */
export function handOf(key: string): { rot: number; size: number; nameRot: number } {
  const r = mulberry32(hashString(`${key}|wish-jar`));
  return { rot: -1.6 + r() * 2.2, size: 0.95 + r() * 0.09, nameRot: -5 + r() * 3 };
}

/** The tallest a photo is printed, as a share of the writing area's height. */
export const PHOTO_MOST = 0.38;
/** A photo's printed box on the sheet, in frame pixels: its own shape, as wide as the words at most, as tall as PHOTO_MOST. */
export function photoBox(
  width: number,
  height: number,
  room = { w: TEXT_W, h: TEXT_H },
): { w: number; h: number } {
  const shape = width > 0 && height > 0 ? width / height : 1;
  const h = Math.min(room.h * PHOTO_MOST, (room.w * 0.92) / shape);
  return { w: h * shape, h };
}

/* ------------------------------------------------------------------------------------------------
 * The notes.
 * ---------------------------------------------------------------------------------------------- */

/** The notes a jar holds: in their own order, at most as many as it has pictures for. */
export const notesIn = <T>(list: readonly T[] | undefined): T[] => (list ?? []).slice(0, MOST);

/** How far through the gift the notes have taken them, for the progress the end screen reports: up to 65. */
export const progressOf = (read: number, total: number) =>
  total > 0 ? Math.round(5 + (60 * Math.min(read, total)) / total) : 5;

/** The pictures the first screen needs, for a jar of `count` notes: the jar, the pull, and the sheet. */
export function artFor(count: number): string[] {
  const n = Math.min(MOST, Math.max(0, count));
  const names = [restFrame(n, n), pulledFrame(n, n), restFrame(n - 1, n), "roll", ...UNROLL];
  return [...new Set(names)].map(src);
}
