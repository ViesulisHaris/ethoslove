import { describe, expect, it } from "vitest";
import { apply, rectToQuadCss, squareToQuad, type Quad } from "@/templates/heart-popup/homography";
import { FRAME, FRAMES, META } from "@/templates/heart-popup/art-map";

const close = (a: readonly number[], b: readonly number[], eps = 1e-6) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i], -Math.log10(eps)));

/** Multiply a CSS matrix3d (column-major) by the point (x, y, 0, 1) and divide by w. */
function cssApply(css: string, x: number, y: number): [number, number] {
  const m = css.slice("matrix3d(".length, -1).split(",").map(Number);
  const X = m[0] * x + m[4] * y + m[12];
  const Y = m[1] * x + m[5] * y + m[13];
  const W = m[3] * x + m[7] * y + m[15];
  return [X / W, Y / W];
}

describe("heart-popup homography", () => {
  const quads: Quad[] = [
    [[0, 0], [2, 0], [2, 3], [0, 3]],
    [[10, 5], [40, 2], [44, 70], [8, 60]],
    [[95, 419], [365, 399], [365, 802], [110, 855]],
  ];

  it("sends each corner of the unit square to its corner of the quad", () => {
    for (const q of quads) {
      const m = squareToQuad(q);
      close(apply(m, 0, 0), q[0]);
      close(apply(m, 1, 0), q[1]);
      close(apply(m, 1, 1), q[2]);
      close(apply(m, 0, 1), q[3]);
    }
  });

  it("keeps straight lines straight: the square's middle lands where the quad's diagonals cross", () => {
    const q = quads[1];
    const [[x0, y0], , [x2, y2]] = q;
    const [, [x1, y1], , [x3, y3]] = q;
    // Intersection of the diagonals p0–p2 and p1–p3.
    const den = (x0 - x2) * (y1 - y3) - (y0 - y2) * (x1 - x3);
    const t = ((x0 - x1) * (y1 - y3) - (y0 - y1) * (x1 - x3)) / den;
    close(apply(squareToQuad(q), 0.5, 0.5), [x0 + t * (x2 - x0), y0 + t * (y2 - y0)]);
  });

  it("writes a matrix3d that puts a w × h box's corners on the quad", () => {
    const q = quads[2];
    const css = rectToQuadCss(270, 440, q);
    expect(css.startsWith("matrix3d(")).toBe(true);
    close(cssApply(css, 0, 0), q[0], 1e-3);
    close(cssApply(css, 270, 0), q[1], 1e-3);
    close(cssApply(css, 270, 440), q[2], 1e-3);
    close(cssApply(css, 0, 440), q[3], 1e-3);
  });

  it("reads the linings of the open card in the order the template assumes", () => {
    const meta = META[FRAMES[FRAMES.length - 1]] as { left: [number, number][]; right: [number, number][] };
    const px = (p: [number, number]): [number, number] => [p[0] * FRAME.w, p[1] * FRAME.h];
    // Left lining: outer-top, spine-top, spine-bottom, outer-bottom. The spine is to the right of the outer edge.
    const [lt, ls, lsb, lb] = meta.left.map(px);
    expect(ls[0]).toBeGreaterThan(lt[0]);
    expect(lsb[0]).toBeGreaterThan(lb[0]);
    expect(lb[1]).toBeGreaterThan(lt[1]);
    // Right lining: spine-top, outer-top, outer-bottom, spine-bottom.
    const [rs, rt, rb, rsb] = meta.right.map(px);
    expect(rt[0]).toBeGreaterThan(rs[0]);
    expect(rb[0]).toBeGreaterThan(rsb[0]);
    expect(rsb[1]).toBeGreaterThan(rs[1]);
  });
});
