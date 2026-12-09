/**
 * Laying a flat rectangle onto a quad seen in perspective: the names written on the card's linings.
 * Pure maths, no DOM, so it is tested on its own (tests/unit/heart-popup-homography.test.ts; copied for the plate and the tape of Do Not Press).
 */

export type Pt = readonly [number, number];
/** Corners in order: top-left, top-right, bottom-right, bottom-left of the rectangle they receive. */
export type Quad = readonly [Pt, Pt, Pt, Pt];
/** Row-major 3×3, the last entry fixed at 1: x' = (a x + b y + c) / (g x + h y + 1). */
export type Mat3 = readonly [number, number, number, number, number, number, number, number, number];

/** The projective map that takes the unit square (0,0) (1,0) (1,1) (0,1) to `q`, corner for corner. */
export function squareToQuad(q: Quad): Mat3 {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const sx = x0 - x1 + x2 - x3;
  const sy = y0 - y1 + y2 - y3;
  if (Math.abs(sx) < 1e-12 && Math.abs(sy) < 1e-12) {
    return [x1 - x0, x3 - x0, x0, y1 - y0, y3 - y0, y0, 0, 0, 1];
  }
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / det;
  const h = (dx1 * sy - sx * dy1) / det;
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1];
}

/** Where `m` sends the point (x, y). */
export function apply(m: Mat3, x: number, y: number): [number, number] {
  const w = m[6] * x + m[7] * y + m[8];
  return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w];
}

/**
 * The CSS `matrix3d` that draws a `w` × `h` box (transform-origin at its top-left corner) onto `q`.
 * `q` is in the same pixels as the box's parent.
 */
export function rectToQuadCss(w: number, h: number, q: Quad): string {
  const m = squareToQuad(q);
  // First shrink the box to the unit square, then the square to the quad.
  const a = m[0] / w, b = m[1] / h, c = m[2];
  const d = m[3] / w, e = m[4] / h, f = m[5];
  const g = m[6] / w, k = m[7] / h;
  const n = (v: number) => Number(v.toFixed(9));
  // matrix3d is column-major: x, y, z, w of the first column, then the second…
  return `matrix3d(${[a, d, 0, g, b, e, 0, k, 0, 0, 1, 0, c, f, 0, 1].map(n).join(",")})`;
}
