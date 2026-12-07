/**
 * Text set into a picture in perspective: a box of `w` by `h` laid onto a four-cornered patch of the picture.
 *
 * The open sheet's writing area (`META[...].text`) is a quad, a near-rectangle a hair wider at its foot than at its head,
 * because the sheet leans away from the lens. A CSS `matrix3d` can carry a plain box onto any such quad: it is the
 * projective map (a homography) from the box's corners to the quad's, written as a 4 × 4 matrix whose fourth row does the
 * division. Kept on its own so a test can hold the corners to where they must land.
 */

export type Pt = readonly [number, number];
/** Four corners, clockwise from the top left: top left, top right, bottom right, bottom left. */
export type Quad = readonly [Pt, Pt, Pt, Pt];

/** The map from the unit square to `q`: x = (a·u + b·v + c) / (g·u + h·v + 1), and y likewise with d, e, f. */
export type Projective = { a: number; b: number; c: number; d: number; e: number; f: number; g: number; h: number };

/** The homography that carries the unit square's corners (0,0), (1,0), (1,1), (0,1) to the quad's, in that order (Heckbert). */
export function squareToQuad(q: Quad): Projective {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const sx = x0 - x1 + x2 - x3;
  const sy = y0 - y1 + y2 - y3;
  if (Math.abs(sx) < 1e-12 && Math.abs(sy) < 1e-12) {
    // a parallelogram: no division needed
    return { a: x1 - x0, b: x3 - x0, c: x0, d: y1 - y0, e: y3 - y0, f: y0, g: 0, h: 0 };
  }
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / det;
  const h = (dx1 * sy - sx * dy1) / det;
  return { a: x1 - x0 + g * x1, b: x3 - x0 + h * x3, c: x0, d: y1 - y0 + g * y1, e: y3 - y0 + h * y3, f: y0, g, h };
}

/** Where a point of the unit square lands. */
export function project(p: Projective, u: number, v: number): [number, number] {
  const w = p.g * u + p.h * v + 1;
  return [(p.a * u + p.b * v + p.c) / w, (p.d * u + p.e * v + p.f) / w];
}

/**
 * The CSS `matrix3d` that lays a box of `w` by `h` (its own pixels, `transform-origin: 0 0`) onto `q`, given in the pixels
 * of the box's parent. The 4 × 4 is listed column by column, as CSS wants it.
 */
export function matrix3dFor(w: number, h: number, q: Quad): string {
  const p = squareToQuad(q);
  const sw = 1 / Math.max(1e-9, w);
  const sh = 1 / Math.max(1e-9, h);
  const m = [p.a * sw, p.d * sw, 0, p.g * sw, p.b * sh, p.e * sh, 0, p.h * sh, 0, 0, 1, 0, p.c, p.f, 0, 1];
  return `matrix3d(${m.map((n) => (Math.abs(n) < 1e-12 ? 0 : Number(n.toPrecision(10)))).join(",")})`;
}
