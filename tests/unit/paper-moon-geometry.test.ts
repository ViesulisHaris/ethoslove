import { describe, expect, it } from "vitest";
import { ARCH, BOXES, HOME, LOOKS, PATH } from "@/templates/paper-moon/art-map";
import { bob, castFor, insideArch, metresAt, pathAt, placeFigure, startFor, type Figures, type Side } from "@/templates/paper-moon/geometry";

const CASTS: Figures[] = ["trousers-dress", "dress-trousers", "both-trousers", "both-dresses"];
const SIDES: Side[] = ["left", "right"];

describe("Paper Moon: the two figures on the hill", () => {
  it("reads the hilltop between its measured points, and holds at its ends", () => {
    const [m0, x0, y0] = PATH[0];
    expect(pathAt(m0)).toEqual({ x: x0, y: y0 });
    expect(pathAt(m0 - 1)).toEqual({ x: x0, y: y0 });
    const mid = pathAt((PATH[3][0] + PATH[4][0]) / 2);
    expect(mid.x).toBeCloseTo((PATH[3][1] + PATH[4][1]) / 2, 6);
    expect(mid.y).toBeCloseTo((PATH[3][2] + PATH[4][2]) / 2, 6);
  });

  it("draws the rendered pair exactly where it was rendered when they meet", () => {
    for (const look of LOOKS) {
      expect(placeFigure(look, "trousers-dress", "left", HOME.him).box.map((n) => +n.toFixed(6))).toEqual(BOXES[`${look}/him`].map((n) => +n.toFixed(6)));
      expect(placeFigure(look, "trousers-dress", "right", HOME.her).box.map((n) => +n.toFixed(6))).toEqual(BOXES[`${look}/her`].map((n) => +n.toFixed(6)));
    }
  });

  it("starts every cast apart, wholly inside the arch, and brings them home at the end of the pull", () => {
    for (const look of LOOKS)
      for (const cast of CASTS)
        for (const side of SIDES) {
          const start = startFor(look, cast, side);
          expect(insideArch(placeFigure(look, cast, side, start).box), `${look} ${cast} ${side}`).toBe(true);
          expect(Math.abs(start)).toBeGreaterThan(0.04);
          expect(metresAt(start, side, 0)).toBe(start);
          expect(metresAt(start, side, 1)).toBeCloseTo(side === "left" ? HOME.him : HOME.her, 9);
        }
    expect(ARCH.left).toBeLessThan(ARCH.right);
  });

  it("turns a cut-out round only when it stands on the side it was not rendered for", () => {
    expect(castFor("trousers-dress")).toEqual({ left: { cut: "him", mirrored: false }, right: { cut: "her", mirrored: false } });
    for (const cast of CASTS) {
      const c = castFor(cast);
      expect(c.left.mirrored).toBe(c.left.cut === "her");
      expect(c.right.mirrored).toBe(c.right.cut === "him");
    }
  });

  it("stands still before the first step, and the bob stays a few pixels", () => {
    expect(bob(0)).toEqual({ lift: -0, tilt: 0 });
    for (let d = 0; d < 0.1; d += 0.0013) {
      const { lift, tilt } = bob(d);
      expect(Math.abs(lift)).toBeLessThanOrEqual(0.0022);
      expect(Math.abs(tilt)).toBeLessThanOrEqual(2.6);
    }
  });
});
