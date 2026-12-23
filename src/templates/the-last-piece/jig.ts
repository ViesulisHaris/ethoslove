import { mulberry32 } from "../_shared/random";
import type { P2 } from "../_shared/scene/stage";

/** How a picture is cut: which pieces are in their places to begin with, which lie about, and the one that is missing. */
export type Cutting = { readonly cols: number; readonly rows: number; readonly w: number; readonly h: number; readonly placed: readonly number[]; readonly loose: readonly number[]; readonly last: number };
export const UPRIGHT: Cutting = { cols: 3, rows: 4, w: 510, h: 638, placed: [0, 2, 9, 10, 11], loose: [7, 3, 1, 8, 5, 6], last: 4 };
export const SIDEWAYS: Cutting = { cols: 4, rows: 3, w: 600, h: 480, placed: [0, 3, 8, 9, 11], loose: [10, 4, 1, 7, 2, 6], last: 5 };

/** Where the middle of the picture lies on the table, and where the loose pieces do, turned a little (degrees). */
export const MIDDLE: P2 = { x: 1200, y: 612 };
export const LYING: readonly (P2 & { readonly turn: number })[] = [
  { x: 942, y: 1072, turn: 11 },
  { x: 1458, y: 1070, turn: -12 },
  { x: 946, y: 156, turn: -9 },
  { x: 1186, y: 150, turn: 14 },
  { x: 940, y: 1318, turn: -13 },
  { x: 1462, y: 1316, turn: 9 },
];

export type Edge = readonly P2[];
const cell = (c: Cutting) => ({ w: c.w / c.cols, h: c.h / c.rows });
/** The most a knob can stick out past its piece. */
export const knob = (c: Cutting) => Math.min(cell(c).w, cell(c).h) * 0.3;

/**
 * One cut, from `a` to `b`: ten points, three curves, a neck and a round head to one side of it (`dir`).
 * The little wandering in it is what makes no two pieces alike.
 */
function cut(a: P2, b: P2, dir: 1 | -1, reach: number, rnd: () => number): Edge {
  const j = () => (rnd() - 0.5) * 0.06;
  const t = 0.1;
  const [p, q, r, s, v] = [j(), j(), j(), j(), j()];
  const at: [number, number][] = [
    [0, 0],
    [0.2, p],
    [0.5 + q + s, -t + r],
    [0.5 - t + q, t + r],
    [0.5 - 2 * t + q - s, 3 * t + r],
    [0.5 + 2 * t + q - s, 3 * t + r],
    [0.5 + t + q, t + r],
    [0.5 + q + s, -t + r],
    [0.8, v],
    [1, 0],
  ];
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const ux = (b.x - a.x) / len;
  const uy = (b.y - a.y) / len;
  return at.map(([l, w]) => ({ x: a.x + ux * l * len - uy * w * dir * reach, y: a.y + uy * l * len + ux * w * dir * reach }));
}

/** Every inner cut of a picture. `across[r][c]` runs left to right under row r; `down[c][r]` runs top to bottom right of column c. */
export function cuts(c: Cutting, seed: number): { across: Edge[][]; down: Edge[][] } {
  const rnd = mulberry32(seed);
  const { w, h } = cell(c);
  const reach = Math.min(w, h);
  const lastRow = Math.floor(c.last / c.cols);
  const lastCol = c.last % c.cols;
  // the last piece has its knobs to the sides and none up or down: it has to lie in a low, wide box
  const side = (): 1 | -1 => (rnd() < 0.5 ? -1 : 1);
  const across = Array.from({ length: c.rows - 1 }, (_, r) =>
    Array.from({ length: c.cols }, (_, k) => {
      const dir = side();
      return cut({ x: k * w, y: (r + 1) * h }, { x: (k + 1) * w, y: (r + 1) * h }, k === lastCol && r === lastRow - 1 ? 1 : k === lastCol && r === lastRow ? -1 : dir, reach, rnd);
    }),
  );
  const down = Array.from({ length: c.cols - 1 }, (_, k) =>
    Array.from({ length: c.rows }, (_, r) => {
      const dir = side();
      return cut({ x: (k + 1) * w, y: r * h }, { x: (k + 1) * w, y: (r + 1) * h }, r === lastRow && k === lastCol - 1 ? 1 : r === lastRow && k === lastCol ? -1 : dir, reach, rnd);
    }),
  );
  return { across, down };
}

const n = (v: number) => v.toFixed(1);
const curves = (e: Edge) => `C${n(e[1].x)} ${n(e[1].y)} ${n(e[2].x)} ${n(e[2].y)} ${n(e[3].x)} ${n(e[3].y)}C${n(e[4].x)} ${n(e[4].y)} ${n(e[5].x)} ${n(e[5].y)} ${n(e[6].x)} ${n(e[6].y)}C${n(e[7].x)} ${n(e[7].y)} ${n(e[8].x)} ${n(e[8].y)} ${n(e[9].x)} ${n(e[9].y)}`;
const back = (e: Edge): Edge => [...e].reverse();

/** The outline of one piece, in the picture's own coordinates, as an SVG path: clockwise from its top left corner. */
export function outline(c: Cutting, all: ReturnType<typeof cuts>, id: number): string {
  const { w, h } = cell(c);
  const col = id % c.cols;
  const row = Math.floor(id / c.cols);
  const line = (x: number, y: number) => `L${n(x)} ${n(y)}`;
  return [
    `M${n(col * w)} ${n(row * h)}`,
    row > 0 ? curves(all.across[row - 1][col]) : line((col + 1) * w, 0),
    col < c.cols - 1 ? curves(all.down[col][row]) : line(c.w, (row + 1) * h),
    row < c.rows - 1 ? curves(back(all.across[row][col])) : line(col * w, c.h),
    col > 0 ? curves(back(all.down[col - 1][row])) : line(0, row * h),
    "Z",
  ].join("");
}
/** All the inner cuts as one path, for the back of the finished picture. */
export function seams(c: Cutting, all: ReturnType<typeof cuts>): string {
  return [...all.across, ...all.down].flat().map((e) => `M${n(e[0].x)} ${n(e[0].y)}${curves(e)}`).join("");
}
/** The middle of a piece's place, on the table. */
export function homeOf(c: Cutting, id: number): P2 {
  const { w, h } = cell(c);
  return { x: MIDDLE.x - c.w / 2 + ((id % c.cols) + 0.5) * w, y: MIDDLE.y - c.h / 2 + (Math.floor(id / c.cols) + 0.5) * h };
}
export const sizeOf = cell;
