import { describe, expect, it } from "vitest";
import { template } from "@/templates/the-award";
import { fieldsSchema } from "@/templates/the-award/schema";
import { FRAME } from "@/templates/the-award/art-map";
import { apply, squareToQuad } from "@/templates/the-award/homography";
import {
  ADVANCE,
  CLEAN_AT,
  CLOSE_PLAQUE,
  DUST_BOX,
  FILL_H,
  FILL_W,
  KEY_BANDS,
  PLAQUE_HIT,
  PLAQUE_IN_DUST,
  PLATE,
  PUSH,
  WIDE_PLAQUE,
  bandInDust,
  boundsOf,
  closeOpacity,
  easeInOut,
  fitPlaque,
  fitsPlate,
  moveAt,
} from "@/templates/the-award/scene";
import { dustGrid, wipeAt, wipeBand, wipedIn } from "@/templates/the-award/wipe";

const widthOf = (line: string, size: number) => line.length * ADVANCE * size;

describe("the award: the words on the plaque", () => {
  it("sets a short award on one line, large but no bigger than a plaque wants", () => {
    const t = fitPlaque("Best Hugs", "awarded to Jake");
    expect(t.lines).toEqual(["BEST HUGS"]);
    expect(t.name).toBe("AWARDED TO JAKE");
    expect(t.size).toBeGreaterThan(PLATE.h * 0.15);
    expect(t.size).toBeLessThanOrEqual(PLATE.h * 0.2 + 1e-9);
    expect(t.nameSize).toBeLessThan(t.size);
    expect(fitsPlate(t)).toBe(true);
  });

  it("breaks a 64-character award into balanced lines by words, all inside 86% of the width and 80% of the height", () => {
    const award = "Lifetime Achievement in Stealing the Blanket Every Single Winter";
    expect(award).toHaveLength(64);
    const t = fitPlaque(award, "awarded to Jake");
    expect(t.lines.length).toBeGreaterThanOrEqual(2);
    expect(t.lines.length).toBeLessThanOrEqual(3);
    // Every word is kept, in order, and none is cut.
    expect(t.lines.join(" ")).toBe(award.toUpperCase());
    const lengths = t.lines.map((l) => l.length);
    expect(Math.max(...lengths) - Math.min(...lengths)).toBeLessThan(12);
    for (const l of t.lines) expect(widthOf(l, t.size)).toBeLessThanOrEqual(PLATE.w * FILL_W + 1e-6);
    expect(t.height).toBeLessThanOrEqual(PLATE.h * FILL_H + 1e-6);
    expect(fitsPlate(t)).toBe(true);
  });

  it("shrinks one long word until it fits, rather than cutting it", () => {
    const word = "Supercalifragilisticexpialidociousnessness";
    const t = fitPlaque(word, "otorgado a Álex");
    expect(t.lines).toEqual([word.toUpperCase()]);
    expect(widthOf(t.lines[0], t.size)).toBeLessThanOrEqual(PLATE.w * FILL_W + 1e-6);
    expect(t.size).toBeGreaterThan(8);
    expect(t.name).toBe("OTORGADO A ÁLEX");
    expect(fitsPlate(t)).toBe(true);
  });

  it("keeps a long name on its line too", () => {
    const t = fitPlaque("Best Pancakes", "awarded to Maximiliano Fernández-Castellanos");
    expect(widthOf(t.name, t.nameSize)).toBeLessThanOrEqual(PLATE.w * FILL_W + 1e-6);
    expect(fitsPlate(t)).toBe(true);
  });

  it("is laid on the plaque corner for corner by the homography", () => {
    const m = squareToQuad(CLOSE_PLAQUE);
    const corners = [apply(m, 0, 0), apply(m, 1, 0), apply(m, 1, 1), apply(m, 0, 1)];
    corners.forEach((c, i) => {
      expect(c[0]).toBeCloseTo(CLOSE_PLAQUE[i][0], 6);
      expect(c[1]).toBeCloseTo(CLOSE_PLAQUE[i][1], 6);
    });
  });
});

describe("the award: the push-in", () => {
  it("lays the wide shot's plaque on the close shot's plaque within 2 px at 723 × 1286", () => {
    expect(FRAME).toEqual({ w: 723, h: 1286 });
    const end = moveAt(1);
    WIDE_PLAQUE.forEach((p, i) => {
      const x = end.s * p[0] + end.tx;
      const y = end.s * p[1] + end.ty;
      expect(Math.abs(x - CLOSE_PLAQUE[i][0]), `corner ${i} x`).toBeLessThan(2);
      expect(Math.abs(y - CLOSE_PLAQUE[i][1]), `corner ${i} y`).toBeLessThan(2);
    });
    // About twice as close: the plaque goes from a third of the frame's width to most of it.
    expect(PUSH.s).toBeGreaterThan(2);
    expect(PUSH.s).toBeLessThan(2.3);
  });

  it("starts where the wide shot is, and grows without going back", () => {
    expect(moveAt(0)).toEqual({ s: 1, tx: 0, ty: 0 });
    let last = 0;
    for (let k = 0; k <= 20; k++) {
      const m = moveAt(easeInOut(k / 20));
      expect(m.s).toBeGreaterThanOrEqual(last);
      last = m.s;
    }
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(1)).toBe(1);
    expect(easeInOut(0.5)).toBeCloseTo(0.5, 6);
  });

  it("fades the close shot in over the last 40% only", () => {
    expect(closeOpacity(0)).toBe(0);
    expect(closeOpacity(0.59)).toBe(0);
    expect(closeOpacity(0.8)).toBeCloseTo(0.5, 6);
    expect(closeOpacity(1)).toBe(1);
  });

  it("gives the plaque a hit box 30% bigger than itself, inside the frame", () => {
    const b = boundsOf(WIDE_PLAQUE);
    expect(PLAQUE_HIT[2]).toBeCloseTo(b[2] * 1.3, 6);
    expect(PLAQUE_HIT[3]).toBeCloseTo(b[3] * 1.3, 6);
    expect(PLAQUE_HIT[0]).toBeGreaterThan(0);
    expect(PLAQUE_HIT[0] + PLAQUE_HIT[2]).toBeLessThan(FRAME.w);
    expect(PLAQUE_HIT[1] + PLAQUE_HIT[3]).toBeLessThan(FRAME.h);
  });
});

describe("the award: the dust", () => {
  it("covers the plaque and a hair round it", () => {
    const b = boundsOf(CLOSE_PLAQUE);
    expect(DUST_BOX[0]).toBeLessThan(b[0]);
    expect(DUST_BOX[1]).toBeLessThan(b[1]);
    expect(DUST_BOX[0] + DUST_BOX[2]).toBeGreaterThan(b[0] + b[2]);
    expect(DUST_BOX[1] + DUST_BOX[3]).toBeGreaterThan(b[1] + b[3]);
    expect(PLAQUE_IN_DUST.u0).toBeGreaterThan(0);
    expect(PLAQUE_IN_DUST.u1).toBeLessThan(1);
  });

  it("is not clean after a rub across part of it, and is after most of it", () => {
    const aspect = DUST_BOX[3] / DUST_BOX[2];
    const grid = dustGrid();
    // One stroke across the middle.
    for (let u = 0; u <= 1; u += 0.02) wipeAt(grid, u, 0.5, 0.075 * 0.85, aspect);
    expect(wipedIn(grid, PLAQUE_IN_DUST)).toBeLessThan(CLEAN_AT);
    // Back and forth down the whole plaque.
    for (const v of [0.15, 0.3, 0.7, 0.85]) for (let u = 0; u <= 1; u += 0.02) wipeAt(grid, u, v, 0.075 * 0.85, aspect);
    expect(wipedIn(grid, PLAQUE_IN_DUST)).toBeGreaterThanOrEqual(CLEAN_AT);
  });

  it("cleans with the fifth press of a key, not the fourth", () => {
    const grid = dustGrid();
    KEY_BANDS.forEach((band, i) => {
      const [v0, v1] = bandInDust(band);
      wipeBand(grid, v0, v1);
      const share = wipedIn(grid, PLAQUE_IN_DUST);
      if (i < 4) expect(share, `press ${i + 1}`).toBeLessThan(CLEAN_AT);
      else expect(share, `press ${i + 1}`).toBeGreaterThanOrEqual(CLEAN_AT);
    });
    expect(KEY_BANDS).toHaveLength(5);
  });

  it("never clears by itself: a fresh grid is all dust", () => {
    expect(wipedIn(dustGrid(), PLAQUE_IN_DUST)).toBe(0);
  });
});

describe("the award: its fields and demos", () => {
  it("defaults to empty fields, so the gift's language gives the words", () => {
    expect(fieldsSchema.parse({})).toEqual({ intro: "", award: "" });
  });

  it("has a demo in both languages that passes its own schema, with the words of the brief", () => {
    const { en, es } = template.demoData;
    expect(fieldsSchema.parse(en.fields)).toEqual({ award: "Lifetime Achievement in Stealing the Blanket", intro: "And the award goes to…" });
    expect(fieldsSchema.parse(es.fields)).toEqual({ award: "Premio a toda una vida robando la manta", intro: "Y el premio es para…" });
    expect([en.senderName, en.recipientName]).toEqual(["Mia", "Jake"]);
    expect([es.senderName, es.recipientName]).toEqual(["Marta", "Álex"]);
    for (const d of [en, es]) {
      expect(d.photos.length).toBeLessThanOrEqual(template.manifest.features.photos.max);
      expect(fitsPlate(fitPlaque(d.fields.award, `awarded to ${d.recipientName}`))).toBe(true);
    }
  });

  it("is premium, asks for the award first and loads its four pictures", () => {
    expect(template.manifest.tier).toBe("premium");
    expect(template.leadFields?.keys).toEqual(["award", "intro"]);
    expect(template.assets?.(template.demoData.en)).toHaveLength(4);
  });
});
