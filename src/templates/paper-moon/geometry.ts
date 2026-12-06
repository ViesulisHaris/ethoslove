import { ARCH, BOXES, HOME, PATH, type PaperMoonLook } from "./art-map";

/** Where the hilltop is at `m` metres across, as fractions of the frame (straight lines between the measured points). */
export function pathAt(m: number): { x: number; y: number } {
  const first = PATH[0];
  const last = PATH[PATH.length - 1];
  if (m <= first[0]) return { x: first[1], y: first[2] };
  if (m >= last[0]) return { x: last[1], y: last[2] };
  for (let i = 1; i < PATH.length; i++) {
    const [m1, x1, y1] = PATH[i];
    if (m <= m1) {
      const [m0, x0, y0] = PATH[i - 1];
      const t = (m - m0) / (m1 - m0);
      return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t };
    }
  }
  return { x: last[1], y: last[2] };
}

export type Figures = "trousers-dress" | "dress-trousers" | "both-trousers" | "both-dresses";
export type Side = "left" | "right";
type Cut = "him" | "her";

/** Where each figure starts, in metres: apart on the hilltop, inside the arch and out from behind the tree on the left. */
export const START = { left: -0.05, right: 0.064 } as const;
const HOME_OF: Record<Side, number> = { left: HOME.him, right: HOME.her };

/** Which cut-out stands on each side, and whether it is turned round to face the other. */
export function castFor(figures: Figures): Record<Side, { cut: Cut; mirrored: boolean }> {
  switch (figures) {
    case "dress-trousers":
      return { left: { cut: "her", mirrored: true }, right: { cut: "him", mirrored: true } };
    case "both-trousers":
      return { left: { cut: "him", mirrored: false }, right: { cut: "him", mirrored: true } };
    case "both-dresses":
      return { left: { cut: "her", mirrored: true }, right: { cut: "her", mirrored: false } };
    default:
      return { left: { cut: "him", mirrored: false }, right: { cut: "her", mirrored: false } };
  }
}

/**
 * A small per-combination nudge (frame fractions) so the two reaching hands meet once a cut-out is
 * turned round and stood at the other place. Checked by eye at the end state.
 */
const NUDGE: Record<Figures, Record<Side, number>> = {
  "trousers-dress": { left: 0, right: 0 },
  "dress-trousers": { left: 0, right: 0 },
  "both-trousers": { left: 0, right: 0 },
  "both-dresses": { left: 0, right: 0 },
};

/** Where a side starts for this cast: as far apart as `START`, pulled in until the cut-out is wholly inside the arch. */
export function startFor(look: PaperMoonLook, figures: Figures, side: Side): number {
  const sign = side === "left" ? -1 : 1;
  for (let m = Math.abs(START[side]); m > 0.02; m -= 0.001) {
    if (insideArch(placeFigure(look, figures, side, sign * m).box)) return sign * m;
  }
  return sign * 0.02;
}

/** Where the soles are in either cut-out, as a share of its height (measured from the pictures' alpha). */
const SOLES = 0.965;

/** The progress of the pull (0 apart, 1 together) as metres for one side. */
export const metresAt = (start: number, side: Side, p: number) =>
  start + (HOME_OF[side] - start) * p;

/**
 * Where to draw one figure: its box in the frame (fractions, [left, top, width, height]), whether
 * it is mirrored, and its foot point (the pivot for the walking tilt), for `m` metres across.
 */
export function placeFigure(look: PaperMoonLook, figures: Figures, side: Side, m: number) {
  const { cut, mirrored } = castFor(figures)[side];
  const box = BOXES[`${look}/${cut}`];
  const own = pathAt(cut === "him" ? HOME.him : HOME.her);
  const there = pathAt(m);
  const [l, t, w, h] = box;
  // The figure rendered on this side stands with its soles where this cut-out's must be at home
  // (both cut-outs stand a little behind the crest, so the soles are not on PATH itself).
  const ref = BOXES[`${look}/${side === "left" ? "him" : "her"}`];
  const home = pathAt(HOME_OF[side]);
  const soles = ref[1] + ref[3] * SOLES - (t + h * SOLES);
  // mirrored about the cut-out's own foot point, then carried to where it is on the path
  const flipped = mirrored ? 2 * own.x - (l + w) : l;
  const left = flipped + (there.x - own.x) + NUDGE[figures][side];
  const top = t + soles + (there.y - home.y);
  const foot = { x: (own.x - flipped) / w, y: SOLES };
  return { cut, mirrored, box: [left, top, w, h] as const, foot };
}

/** The walking bob for `d` metres travelled: a lift (frame fractions, up is negative) and a tilt in degrees. */
export function bob(d: number): { lift: number; tilt: number } {
  const step = 0.009;
  const phase = (Math.abs(d) / step) * Math.PI;
  return { lift: -Math.abs(Math.sin(phase)) * 0.0022, tilt: Math.sin(phase) * 2.6 };
}

/** True when a box (frame fractions) is inside the arch's sides. */
export const insideArch = ([l, , w]: readonly number[]) =>
  l >= ARCH.left - 0.005 && l + w <= ARCH.right + 0.005;
