import type { StockingFields } from "./schema";
import { ART } from "./art-map";

/** What is in it, from the top down, the letter last of all. */
export const THINGS = ["cane", "orange", "coin", "ginger", "box", "scroll"] as const;
export type Thing = (typeof THINGS)[number];
/** The last of them: what is left when the presents are out. */
export const LETTER = THINGS.length - 1;

/** The stocking's opening, the top edge of its cuff. */
export const MOUTH = { x: 1120, y: 512 } as const;
/** How much of a thing looks out of the stocking before it is pulled. */
const PEEK: Record<Thing, number> = { cane: 118, orange: 104, coin: 92, ginger: 112, box: 84, scroll: 124 };
/** Where across the opening each one stands. */
const LEAN: Record<Thing, { x: number; turn: number }> = { cane: { x: 34, turn: -5 }, orange: { x: -8, turn: 4 }, coin: { x: 26, turn: 9 }, ginger: { x: -14, turn: -6 }, box: { x: 6, turn: 5 }, scroll: { x: 16, turn: 3 } };

export type Place = { readonly x: number; readonly y: number; readonly scale: number; readonly rotate: number };
const size = (t: Thing) => {
  const [, , w, h] = ART.cuts[t];
  return { w, h };
};
const middle = (t: Thing) => {
  const [l, top, w, h] = ART.cuts[t];
  return { x: l + w / 2, y: top + h / 2 };
};
/** A place for its middle, as how far that is from where it was drawn. */
const at = (t: Thing, x: number, y: number, scale: number, rotate: number): Place => {
  const m = middle(t);
  return { x: x - m.x, y: y - m.y, scale, rotate };
};

/** In the stocking, looking out of it. */
export const inside = (t: Thing): Place => at(t, MOUTH.x + LEAN[t].x, MOUTH.y - PEEK[t] + size(t).h / 2, 1, LEAN[t].turn);
/** Still deeper: before the one on top of it is gone. */
export const under = (t: Thing): Place => {
  const p = inside(t);
  return { ...p, y: p.y + PEEK[t] + 24 };
};
/** How far up it has to come before its foot is over the edge. */
export const wayOut = (t: Thing): number => size(t).h - PEEK[t] + 10;
/** Held up to be looked at. */
export const held = (t: Thing): Place => at(t, 1200, 660, Math.min(2.05, 520 / size(t).h), t === "scroll" ? -8 : 0);

/** Set down on the hearth, in a row, each on its own foot. */
const ROW = [905, 1040, 1165, 1310, 1470];
const HEARTH = 1566;
export const down = (t: Thing, i: number): Place => {
  const k = t === "cane" || t === "ginger" ? 0.66 : 0.72;
  return at(t, ROW[i] ?? 1200, HEARTH - (size(t).h * k) / 2 + (i % 2 ? 6 : 0), k, [-8, 0, 3, 2, -2][i] ?? 0);
};

/** What each says: the sender's line, or ours where there is none. */
export function notesFor(notes: StockingFields["notes"], ours: readonly string[]): string[] {
  return ours.map((line, i) => notes[i]?.trim() || line);
}
