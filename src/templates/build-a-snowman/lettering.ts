/** How far a line's ink goes from where it is written: to either side, and over and under its line. */
export type Ink = { left: number; right: number; up: number; down: number };
export type Line = { text: string; x: number; y: number };

/** A word, or a piece of one: `on` is what comes between it and the piece before it on the same line. */
type Piece = { text: string; on: " " | "" };
const joined = (p: readonly Piece[]) => p.map((v, i) => (i ? v.on + v.text : v.text)).join("");
/** Every way to break the pieces over `n` lines, keeping their order. */
function breaks(pieces: readonly Piece[], n: number): string[][] {
  if (n === 1) return [[joined(pieces)]];
  const out: string[][] = [];
  for (let i = 1; i <= pieces.length - n + 1; i++) for (const rest of breaks(pieces.slice(i), n - 1)) out.push([joined(pieces.slice(0, i)), ...rest]);
  return out;
}
/** Where a word may be broken: after a hyphen, and only a piece too long for any board where it has to be. */
const cut = (word: string): Piece[] => (word.match(/[^-]+-*|-+/g) ?? [word]).flatMap((v) => v.match(/.{1,17}/gu) ?? [v]).map((text, i) => ({ text, on: i ? "" : " " }));

/**
 * Words on a sign, the way a painter would space them: as big as the board allows, on as many lines as
 * lets them be biggest, every line in the middle by what is painted and not by what the font leaves round it.
 */
export function layOut(text: string, w: number, h: number, measure: (text: string, px: number) => Ink): { size: number; lines: Line[] } {
  const pieces = text.trim().split(/\s+/).filter(Boolean).flatMap(cut);
  if (!pieces.length) return { size: 1, lines: [] };
  const LEAD = 0.92;
  const PROBE = 100;
  // the same height for every line of a size: a line without tall letters must not sit closer to the next
  const tall = measure("bdhklp", PROBE);
  const most = 78;
  let best = { size: 0, lines: [joined(pieces)] };
  for (let n = 1; n <= Math.min(3, pieces.length); n++)
    for (const lines of breaks(pieces, n)) {
      const wide = Math.max(...lines.map((l) => { const m = measure(l, PROBE); return m.left + m.right; }));
      const high = tall.up + tall.down + (n - 1) * LEAD * PROBE;
      const size = Math.min(most, (PROBE * w) / wide, (PROBE * h) / high);
      if (size > best.size + 0.5) best = { size, lines };
    }
  const { size, lines } = best;
  const inks = lines.map((l) => measure(l, size));
  // from the top of the first line's ink to the bottom of the last one's, in the middle of the board
  const step = LEAD * size;
  const ink = inks[0].up + (lines.length - 1) * step + inks[lines.length - 1].down;
  const y0 = (h - ink) / 2 + inks[0].up;
  return { size, lines: lines.map((l, i) => ({ text: l, x: (w - inks[i].left - inks[i].right) / 2 + inks[i].left, y: y0 + i * step })) };
}
