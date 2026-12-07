/**
 * Words set onto a picture's own surface: the homography that takes a flat box of `w` by `h` px onto
 * four corners of the picture (clockwise from the top left), as a CSS `matrix3d`. The card cut-out is
 * rendered a hair off square to the lens, so its words are too.
 */

export type Pt = readonly [number, number];
/** Four corners, clockwise from the top left. */
export type Quad = readonly [Pt, Pt, Pt, Pt];

/**
 * The projective map of the unit square onto `q`, as [a, b, c, d, e, f, g, h] with
 * x' = (a x + b y + c) / (g x + h y + 1) and y' = (d x + e y + f) / (g x + h y + 1).
 * (Heckbert's square-to-quad: affine when the quad is a parallelogram.)
 */
export function squareToQuad(q: Quad): [number, number, number, number, number, number, number, number] {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx3 = x0 - x1 + x2 - x3;
  const dy3 = y0 - y1 + y2 - y3;
  if (Math.abs(dx3) < 1e-9 && Math.abs(dy3) < 1e-9) return [x1 - x0, x3 - x0, x0, y1 - y0, y3 - y0, y0, 0, 0];
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const det = dx1 * dy2 - dx2 * dy1 || 1e-9;
  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const h = (dx1 * dy3 - dx3 * dy1) / det;
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h];
}

/** Where the map takes a point of the `w` by `h` box. */
export function mapPoint(q: Quad, w: number, h: number, x: number, y: number): [number, number] {
  const [a, b, c, d, e, f, g, k] = squareToQuad(q);
  const u = x / w;
  const v = y / h;
  const z = g * u + k * v + 1;
  return [(a * u + b * v + c) / z, (d * u + e * v + f) / z];
}

/** The `matrix3d` that lays a `w` by `h` box (transform-origin 0 0) onto `q`. */
export function quadMatrix(q: Quad, w: number, h: number): string {
  const [a, b, c, d, e, f, g, k] = squareToQuad(q);
  const sw = 1 / Math.max(1e-6, w);
  const sh = 1 / Math.max(1e-6, h);
  // column-major: the box's x and y are scaled to the unit square first
  const m = [a * sw, d * sw, 0, g * sw, b * sh, e * sh, 0, k * sh, 0, 0, 1, 0, c, f, 0, 1];
  return `matrix3d(${m.map((n) => +n.toFixed(6)).join(",")})`;
}

/** The flat box a quad's words are set in before they are laid on it: as wide as its two long edges on average, as tall as its sides. */
export function quadBox(q: Quad): { w: number; h: number } {
  const len = (p: Pt, r: Pt) => Math.hypot(r[0] - p[0], r[1] - p[1]);
  return { w: (len(q[0], q[1]) + len(q[3], q[2])) / 2, h: (len(q[0], q[3]) + len(q[1], q[2])) / 2 };
}
