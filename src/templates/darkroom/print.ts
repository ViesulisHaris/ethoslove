import { lerp } from "../_shared/scene/fit";
import type { P2 } from "../_shared/scene/stage";
import { rectToQuadCss, type Quad } from "../heart-popup/homography";

/** A print as the page draws it, before it is laid anywhere: four to five, like the paper in the tray. */
export const PRINT = { w: 400, h: 500 } as const;
/** How wide one is on the line, and how far above the line's mark it is held by its peg. */
export const HUNG = { w: 186, up: 14 } as const;
/** How far the finger rocks the tray (in the picture's pixels, there and back all counted) until a photo is all there. */
export const ROCKS = 1500;

/** Which pegs are used, out of three above and three below, so that few prints still hang evenly. */
const ORDER: readonly (readonly number[])[] = [[1], [0, 2], [0, 1, 2], [0, 2, 3, 5], [0, 1, 2, 3, 5], [0, 1, 2, 3, 4, 5]];
export const pegsFor = (n: number) => ORDER[Math.min(6, Math.max(1, n)) - 1];

/** The four corners of an upright print, `w` wide, by its middle. */
export function upright(mid: P2, w: number, tilt = 0): P2[] {
  const h = (w * PRINT.h) / PRINT.w;
  const [c, s] = [Math.cos(tilt), Math.sin(tilt)];
  return [
    [-w / 2, -h / 2],
    [w / 2, -h / 2],
    [w / 2, h / 2],
    [-w / 2, h / 2],
  ].map(([x, y]) => ({ x: mid.x + x * c - y * s, y: mid.y + x * s + y * c }));
}
export const between = (a: readonly P2[], b: readonly P2[], t: number): P2[] => a.map((p, i) => ({ x: lerp(p.x, b[i].x, t), y: lerp(p.y, b[i].y, t) }));
export const layOn = (q: readonly P2[]) => rectToQuadCss(PRINT.w, PRINT.h, q.map((p) => [p.x, p.y] as const) as unknown as Quad);
/** How much of a photo has come up at `d` (0 to 1): the darkest parts first, as they do. */
export const developing = (d: number) => ({ opacity: Math.min(1, d * 2.2), filter: `grayscale(1) contrast(1.12) brightness(${(1 + (1 - d) ** 1.6 * 1.9).toFixed(3)})` });
