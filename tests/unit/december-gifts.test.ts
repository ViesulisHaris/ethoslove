import { describe, expect, it } from "vitest";
import { fitScene } from "@/templates/_shared/scene/fit";
import { UPRIGHT as STILL, multiply, rolled, turned } from "@/templates/_shared/scene/sphere";
import { mulberry32 } from "@/templates/_shared/random";
import { BALLS, FAR, START, THINGS, inHand, lies, near, onSnow, wander as roundAbout, worn } from "@/templates/build-a-snowman/snow";
import { developing, pegsFor, upright } from "@/templates/darkroom/print";
import { HAUNTS, INSIDE, MOUTH, circling, pick, rising, wander } from "@/templates/fireflies/swarm";
import { drift, rays, sweep, wave } from "@/templates/northern-lights/curtains";
import { SHEET, balanced, bookOf, headline, smallSize, starred } from "@/templates/the-fine-print/book";
import { LYING, SIDEWAYS, UPRIGHT, cuts, homeOf, outline, seams } from "@/templates/the-last-piece/jig";

/** The ten gifts of December 2026: the sums behind them, away from their pictures. */

describe("a scene in its window", () => {
  const frame = { w: 2400, h: 1600 };
  const focus = { x: 1200, y: 800, w: 800, h: 1500 };

  it("shows all of what matters, whatever the screen", () => {
    for (const [w, h] of [[390, 844], [360, 640], [320, 568], [1280, 720], [844, 390], [1920, 1080], [768, 1024]]) {
      const f = fitScene(w, h, frame, focus);
      expect(f.x0, `${w}×${h}`).toBeLessThanOrEqual(focus.x - focus.w / 2 + 1);
      expect(f.x1, `${w}×${h}`).toBeGreaterThanOrEqual(focus.x + focus.w / 2 - 1);
      expect(f.y1 - f.y0, `${w}×${h}`).toBeGreaterThanOrEqual(focus.h - 1);
    }
  });

  it("never shows past the picture's edge without saying so", () => {
    for (let w = 300; w < 2600; w += 90)
      for (let h = 320; h < 1500; h += 90) {
        const f = fitScene(w, h, frame, focus);
        if (!f.sides) expect(f.x0, `${w}×${h}`).toBeGreaterThanOrEqual(-3);
        if (!f.ends) expect(f.y0, `${w}×${h}`).toBeGreaterThanOrEqual(-3);
      }
  });
});

describe("a ball that is turned", () => {
  it("comes back when it is rolled back, and stays a turn however often it is rolled", () => {
    let t = STILL;
    for (let i = 0; i < 400; i++) t = rolled(t, 3, 1.5, 120);
    const [x, y, z] = turned(t, [0, 0, 1]);
    expect(Math.hypot(x, y, z)).toBeCloseTo(1, 3);
    const back = rolled(rolled(STILL, 40, 0, 120), -40, 0, 120);
    back.forEach((v, i) => expect(v).toBeCloseTo(STILL[i], 6));
    multiply(STILL, STILL).forEach((v, i) => expect(v).toBe(STILL[i]));
  });
});

describe("Build a Snowman", () => {
  it("stacks three balls, each smaller and higher than the one under it", () => {
    for (const i of [1, 2]) {
      expect(BALLS[i].r).toBeLessThan(BALLS[i - 1].r);
      expect(BALLS[i].y).toBeLessThan(BALLS[i - 1].y);
      expect(FAR[i]).toBeLessThan(FAR[i - 1]);
    }
  });

  it("carries a ball to its place without a jump at either end", () => {
    for (const k of [0, 1, 2]) {
      const from = onSnow(k, START.x, START.y, 1);
      expect(inHand(k, { x: from.x, y: from.y }, from).r).toBeCloseTo(from.r, 6);
      expect(inHand(k, BALLS[k], from).r).toBeCloseTo(BALLS[k].r, 6);
    }
    expect(near(START.y)).toBeGreaterThan(1);
  });

  it("rolls by itself to both sides and back to the middle, and lays its things clear of each other", () => {
    for (const [t, x, y] of [[0, 0, 0], [0.25, 120, -50], [0.75, -120, -150], [1, 0, -200]]) {
      expect(roundAbout(t, 120, -200).x).toBeCloseTo(x, 6);
      expect(roundAbout(t, 120, -200).y).toBeCloseTo(y, 6);
    }
    for (const a of THINGS) for (const b of THINGS) if (a < b) expect(Math.hypot(lies(a).x - lies(b).x, lies(a).y - lies(b).y), `${a} on ${b}`).toBeGreaterThan(90);
    expect(worn("hat").y).toBeLessThan(worn("carrot").y);
  });
});

describe("Northern Lights", () => {
  it("flickers smoothly: no ray ever changes its light in a step, over the seam either", () => {
    for (const from of [0, 254, 1022, 90_000]) for (let x = from; x < from + 4; x += 0.01) expect(Math.abs(wave(x + 0.01) - wave(x)), `at ${x}`).toBeLessThan(0.03);
    for (let x = 0; x < 300; x += 1.7) {
      expect(drift(x)).toBeGreaterThanOrEqual(0);
      expect(drift(x)).toBeLessThanOrEqual(1);
    }
  });

  it("draws rays all along a stroke, however fast the finger was, and sweeps from side to side", () => {
    const along = rays({ x: 0, y: 0 }, { x: 900, y: 0 }, 22, 0, mulberry32(4));
    expect(along).toHaveLength(40);
    expect(along.at(-1)!.x).toBeCloseTo(900, 6);
    for (let i = 1; i < along.length; i++) expect(along[i].x - along[i - 1].x).toBeLessThan(23);
    for (const n of [0, 1, 2, 3]) {
      const s = sweep(n, 700, 1700);
      expect(s[0].x).toBeGreaterThanOrEqual(700);
      expect(s.at(-1)!.x).toBeLessThanOrEqual(1700);
    }
  });
});

describe("Darkroom", () => {
  it("hangs every number of prints evenly, never two on one peg", () => {
    for (let n = 1; n <= 6; n++) {
      const pegs = pegsFor(n);
      expect(new Set(pegs).size).toBe(n);
      const top = pegs.filter((p) => p < 3);
      expect(top.reduce((s, p) => s + p, 0) / top.length, `${n} prints`).toBe(1);
    }
  });

  it("brings a photo up out of the white, and never back", () => {
    let was = -1;
    let bright = Infinity;
    for (let d = 0; d <= 1.0001; d += 0.05) {
      const { opacity, filter } = developing(Math.min(1, d));
      const b = Number(filter.match(/brightness\(([\d.]+)\)/)![1]);
      expect(opacity).toBeGreaterThanOrEqual(was);
      expect(b).toBeLessThanOrEqual(bright);
      [was, bright] = [opacity, b];
    }
    expect([was, bright]).toEqual([1, 1]);
    const [a, b, c] = upright({ x: 0, y: 0 }, 400, 0.3);
    expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeCloseTo(400, 6);
    expect(Math.hypot(c.x - b.x, c.y - b.y)).toBeCloseTo(500, 6);
  });
});

describe("The Last Piece", () => {
  for (const [name, c] of [["upright", UPRIGHT], ["sideways", SIDEWAYS]] as const) {
    it(`cuts an ${name} photo into twelve pieces that are each used once`, () => {
      expect([...c.placed, ...c.loose, c.last].sort((a, b) => a - b)).toEqual(Array.from({ length: c.cols * c.rows }, (_, i) => i));
      expect(LYING.length).toBeGreaterThanOrEqual(c.loose.length);
    });

    it(`cuts an ${name} photo the same for the same gift, with every edge shared by two pieces`, () => {
      const all = cuts(c, 7);
      expect(cuts(c, 7)).toEqual(all);
      expect(cuts(c, 8)).not.toEqual(all);
      for (let id = 0; id < c.cols * c.rows; id++) {
        const d = outline(c, all, id);
        expect(d, `piece ${id}`).toMatch(/^M[\d. -]+.*Z$/);
        expect(d).not.toMatch(/NaN|Infinity/);
      }
      expect(seams(c, all).match(/M/g)).toHaveLength((c.rows - 1) * c.cols + (c.cols - 1) * c.rows);
    });

    it(`keeps the last piece of an ${name} photo inside the picture, where it can be missed`, () => {
      const home = homeOf(c, c.last);
      const first = homeOf(c, 0);
      const end = homeOf(c, c.cols * c.rows - 1);
      expect(home.x).toBeGreaterThan(first.x);
      expect(home.x).toBeLessThan(end.x);
      expect(home.y).toBeGreaterThan(first.y);
      expect(home.y).toBeLessThan(end.y);
    });
  }
});

describe("Fireflies", () => {
  it("has six to catch, that stay near where they live and in the jar once caught", () => {
    expect(HAUNTS).toHaveLength(6);
    for (let i = 0; i < 6; i++)
      for (let t = 0; t < 200; t += 0.9) {
        const p = wander(i, t);
        expect(Math.hypot(p.x - HAUNTS[i].x, p.y - HAUNTS[i].y)).toBeLessThan(110);
        const q = circling(i, t);
        expect(Math.abs(q.x - INSIDE.x)).toBeLessThanOrEqual(INSIDE.rx);
        expect(Math.abs(q.y - INSIDE.y)).toBeLessThanOrEqual(INSIDE.ry);
      }
  });

  it("writes a stroke as one line of lights, none too near another", () => {
    // A pen stroke 400 long, as thin beside the gap as a letter's is.
    const at = pick((x, y) => x >= 10 && x < 410 && y >= 24 && y < 40, 420, 64, 22, 5);
    expect(at.length).toBeGreaterThan(11);
    for (const a of at) for (const b of at) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(22);
    // Down the middle of it; only its two ends may turn a corner.
    for (const p of at) if (p.x > 40 && p.x < 380) expect(Math.abs(p.y - 32)).toBeLessThan(6);
  });

  it("lets them out by the jar's mouth and brings each to its own place", () => {
    const s = { x: 1020, y: 300, delay: 0, bend: 0.4, o: 3 };
    const from = rising(s, 0, 2);
    const to = rising(s, 1, 2);
    expect(Math.hypot(from.x - MOUTH.x, from.y - MOUTH.y)).toBeLessThan(26);
    expect(Math.hypot(to.x - s.x, to.y - s.y)).toBeLessThan(3);
  });
});

describe("The Fine Print", () => {
  const ours = { coupons: ["One back rub", "Breakfast in bed"], small: ["{sender} decides.", "Void on Sundays."], final: "All true.", nobody: "Management" };
  const own = (coupons: string[], smallPrint: string[] = [], final = "") => bookOf({ coupons, smallPrint, final }, "Jake", ours);

  it("prints the sender's coupons, and small print under every one", () => {
    expect(own(["A walk", " ", "A film"], ["", "", "Your choice, my snacks."]).coupons).toEqual([
      { good: "A walk", small: "Jake decides." },
      { good: "A film", small: "Your choice, my snacks." },
    ]);
    expect(own([]).coupons.map((c) => c.good)).toEqual(ours.coupons);
    expect(own([], [], "I mean it.").final).toBe("I mean it.");
    expect(bookOf({ coupons: [], smallPrint: [], final: "" }, " ", ours).coupons[0].small).toBe("Management decides.");
    expect([starred("* mine"), starred("mine")]).toEqual(["* mine", "* mine"]);
  });

  it("sets every promise inside its red frame, in one line or two", () => {
    for (const text of ["Dishes", "One argument, won", "Control of the remote", "One whole day, your plan ok", "Desayuno en la cama, sábado", "Supercalifragilisticexpiali"]) {
      const { size, lines } = headline(text);
      const longest = lines === 1 ? text.length : Math.max(...balanced(text).map((l) => l.length));
      expect(longest * size * 0.54, text).toBeLessThanOrEqual(SHEET.w * 0.74 + 0.01);
      expect(size, text).toBeGreaterThan(30);
    }
    expect(balanced("Control of the remote")).toEqual(["Control of", "the remote"]);
    expect(smallSize("x".repeat(110))).toBeLessThan(smallSize("short"));
  });
});
