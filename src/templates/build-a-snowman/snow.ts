import { clamp, lerp } from "../_shared/scene/fit";
import { about, multiply, type Turn } from "../_shared/scene/sphere";
import { placeOf, type P2 } from "../_shared/scene/stage";
import { ART } from "./art-map";

/** The three balls as they stand in the finished snowman: middle and radius. */
export const BALLS = [0, 1, 2].map((i) => {
  const c = placeOf(ART, `b${i}`);
  return { ...c, r: placeOf(ART, `b${i}r`).x - c.x };
});
/** Where the first one stands on the snow. */
export const SPOT = placeOf(ART, "ground");
/** The eye's own height, on the picture: a thing on the snow is as big as it stands below this line. */
const HORIZON = 210;
/** How much bigger a thing is where it stands on the snow at `y` than at the snowman's own distance. */
export const near = (y: number) => (y - HORIZON) / (SPOT.y - HORIZON);

/** How small a ball starts, of its full size, and how far it has to be rolled, in the picture's pixels. */
export const SMALL = 0.26;
export const FAR = [1500, 1100, 780];
/** Where every new one lies. */
export const START: P2 = { x: 1215, y: 1452 };
/** The snow a ball can be rolled over, from the fence's side to the reader's. */
export const BACK = 1190;
export const FRONT = 1500;
/** The snow is seen from low down: a step away from the eye looks this many times shorter than it is. */
export const FLAT = 1.9;
/** How far over the snow its middle is, of its radius, on the picture. */
export const SITS = 0.91;

/** A ball standing on the snow at (x, y): its middle on the picture, and its radius there. */
export function onSnow(k: number, x: number, y: number, size: number) {
  const r = BALLS[k].r * size * near(y);
  return { x, y: y - r * SITS, r };
}
/** A ball in the hand, on its way from the snow to its place: as big as it is far. */
export function inHand(k: number, at: P2, from: { x: number; y: number; r: number }) {
  const to = BALLS[k];
  const whole = Math.max(1, Math.hypot(to.x - from.x, to.y - from.y));
  const left = Math.hypot(to.x - at.x, to.y - at.y);
  return { x: at.x, y: at.y, r: lerp(to.r, from.r, clamp(left / whole, 0, 1)) };
}
/** How far to either side a ball may go, so that the screen never cuts more than a sliver off it. */
export function reach(k: number, y: number, size: number, x0: number, x1: number): readonly [number, number] {
  const r = onSnow(k, 0, y, size).r;
  const lo = Math.max(560, x0 + r * 0.86);
  const hi = Math.min(1840, x1 - r * 0.86);
  return lo < hi ? [lo, hi] : [(lo + hi) / 2, (lo + hi) / 2];
}

/** How far a step on the picture is, on the snow. */
export const wayOf = (dx: number, dy: number) => Math.hypot(dx, dy * FLAT);
/** Straight up from the snow, as the eye sees it: x right, y down, z towards the eye. */
const UP = [0, -Math.sqrt(1 - 1 / FLAT ** 2), 1 / FLAT] as const;
/**
 * Rolled over the snow by a step on the picture. It turns over like a wheel, about the line that lies
 * across its way on the snow: where it touches it stands still, and its top goes twice as fast as it does.
 */
export function rolledOver(turn: Turn, dx: number, dy: number, r: number): Turn {
  const way = wayOf(dx, dy);
  if (way < 1e-6) return turn;
  const [, c, s] = UP;
  // the same step on the snow itself, and across it: up × step
  const z = dy * FLAT * -c;
  return multiply(about(c * z - s * dy, s * dx, -c * dx, way / r), turn);
}

/** The way a ball takes by itself, for a tap or a key, from 0 to 1: to one side, to the other and back to the middle, `half` wide, and over the snow to `deep` further off, so its track lies in clear turns. */
export function wander(t: number, half: number, deep: number): P2 {
  return { x: Math.sin(t * Math.PI * 2) * half, y: deep * t };
}

/** The dressing: in this order they lie and are drawn, once worn, over each other. */
export const THINGS = ["coal", "carrot", "arms", "scarf", "hat"] as const;
export type Thing = (typeof THINGS)[number];
/** Moved from where they were modelled, so that a phone sees all of every one. */
export const LAID: Record<Thing, P2> = { coal: { x: 6, y: -8 }, carrot: { x: -14, y: -14 }, arms: { x: 66, y: 34 }, scarf: { x: 74, y: 56 }, hat: { x: -26, y: -8 } };
export const lies = (t: Thing): P2 => {
  const p = placeOf(ART, `lie-${t}`);
  return { x: p.x + LAID[t].x, y: p.y + LAID[t].y };
};
export const worn = (t: Thing): P2 => placeOf(ART, `on-${t}`);
