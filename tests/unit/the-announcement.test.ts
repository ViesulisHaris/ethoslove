import { describe, expect, it } from "vitest";
import { FRAME } from "@/templates/the-announcement/art-map";
import { fieldsSchema } from "@/templates/the-announcement/schema";
import { demoData } from "@/templates/the-announcement/demo-data";
import {
  BLINK_BOX,
  CAT_HIT,
  DEFAULTS,
  EAR_TOP,
  EYE_LEFT,
  EYE_RIGHT,
  FALL_BACK,
  FINGER,
  HOLD_MS,
  LINES_GONE_AT,
  WORDS_BOTTOM,
  blinkWaits,
  fillName,
  holdEase,
  linesOpacity,
  stepHold,
  wordsFor,
} from "@/templates/the-announcement/scene";
import { ROLL, rollLevel, rollTaps } from "@/templates/the-announcement/sounds";
import { mulberry32 } from "@/templates/_shared/random";

const empty = fieldsSchema.parse({});

describe("the hold", () => {
  it("fills over HOLD_MS while the finger is down, and never past 1", () => {
    let p = 0;
    for (let t = 0; t < HOLD_MS; t += 16) p = stepHold(p, 16, true);
    expect(p).toBeGreaterThan(0.98);
    expect(stepHold(p, 1000, true)).toBe(1);
    expect(stepHold(0, HOLD_MS / 2, true)).toBeCloseTo(0.5, 5);
  });

  it("falls back twice as fast once the finger lifts, and stops at 0: nothing finishes by itself", () => {
    expect(FALL_BACK).toBe(2);
    expect(stepHold(0.5, HOLD_MS / 4, false)).toBeCloseTo(0.5 - 0.25 * 2, 5);
    expect(stepHold(0.4, 10_000, false)).toBe(0);
    // Let go just short of the top and wait: it only ever goes down.
    let p = 0.97;
    for (let i = 0; i < 300; i++) {
      const next = stepHold(p, 16, false);
      expect(next).toBeLessThanOrEqual(p);
      p = next;
    }
    expect(p).toBe(0);
  });

  it("brings the spotlight up slowly at first, smoothly, from nothing to full", () => {
    expect(holdEase(0)).toBe(0);
    expect(holdEase(1)).toBeCloseTo(1, 9);
    expect(holdEase(0.2)).toBeLessThan(0.2 * 0.5);
    let last = 0;
    for (let x = 0.01; x <= 1; x += 0.01) {
      const y = holdEase(x);
      expect(y).toBeGreaterThanOrEqual(last);
      expect(y).toBeLessThanOrEqual(1 + 1e-9);
      last = y;
    }
    expect(holdEase(-1)).toBe(0);
    expect(holdEase(2)).toBeCloseTo(1, 9);
  });

  it("takes the build-up away by 0.6 of the hold", () => {
    expect(LINES_GONE_AT).toBe(0.6);
    expect(linesOpacity(0)).toBe(1);
    expect(linesOpacity(0.3)).toBeCloseTo(0.5, 5);
    expect(linesOpacity(0.6)).toBe(0);
    expect(linesOpacity(1)).toBe(0);
  });
});

describe("the roll", () => {
  it("taps about 22 times a second, unevenly, inside the window it is asked for", () => {
    const taps = rollTaps(mulberry32(3), 0, 10, 0.5);
    expect(taps.length).toBeGreaterThan(200);
    expect(taps.length).toBeLessThan(240);
    const gaps = taps.slice(1).map((t, i) => t.at - taps[i].at);
    for (const g of gaps) {
      expect(g).toBeGreaterThan((1 / ROLL.rate) * 0.8);
      expect(g).toBeLessThan((1 / ROLL.rate) * 1.2);
    }
    expect(new Set(gaps.map((g) => g.toFixed(4))).size).toBeGreaterThan(gaps.length / 2);
    expect(taps[0].at).toBeGreaterThan(0);
    expect(taps[taps.length - 1].at).toBeLessThanOrEqual(10);
  });

  it("schedules only a short way ahead, so it can stop within 80 ms of the finger lifting", () => {
    // A scheduling pass covers ROLL.lookahead past now; the loop wakes every ROLL.tickMs; the fade takes ROLL.release.
    expect(ROLL.lookahead + ROLL.release).toBeLessThanOrEqual(0.12);
    expect(ROLL.release).toBeLessThanOrEqual(0.08);
    expect(ROLL.tickMs / 1000).toBeLessThan(ROLL.lookahead);
    // Passes that follow each other leave no gap and no double: each starts from the last tap scheduled.
    const rnd = mulberry32(8);
    let last = 0;
    const all: number[] = [];
    for (let now = 0; now < 3; now += ROLL.tickMs / 1000) {
      for (const tap of rollTaps(rnd, Math.max(last, now), now + ROLL.lookahead, now / 3)) {
        all.push(tap.at);
        last = tap.at;
      }
    }
    all.forEach((t, i) => i && expect(t).toBeGreaterThan(all[i - 1]));
    expect(all.length).toBeGreaterThan(55);
    expect(all.length).toBeLessThan(80);
  });

  it("grows with the hold, from a murmur to full", () => {
    expect(rollLevel(0)).toBeCloseTo(10 ** (-16 / 20), 5);
    expect(rollLevel(1)).toBeCloseTo(1, 5);
    for (let p = 0.1; p <= 1; p += 0.1) expect(rollLevel(p)).toBeGreaterThan(rollLevel(p - 0.1));
    const quiet = rollTaps(mulberry32(1), 0, 1, 0.05);
    const loud = rollTaps(mulberry32(1), 0, 1, 0.95);
    const mean = (xs: { level: number }[]) => xs.reduce((s, x) => s + x.level, 0) / xs.length;
    expect(mean(loud)).toBeGreaterThan(mean(quiet) * 3);
  });
});

describe("the cat", () => {
  const inside = (b: readonly number[]) => b[0] >= 0 && b[1] >= 0 && b[0] + b[2] <= FRAME.w && b[1] + b[3] <= FRAME.h;

  it("blinks inside a box round both eyes, about 0.30 of the width by 0.07 of the height, inside the frame", () => {
    expect(inside(BLINK_BOX)).toBe(true);
    expect(BLINK_BOX[2] / FRAME.w).toBeCloseTo(0.3, 2);
    expect(BLINK_BOX[3] / FRAME.h).toBeCloseTo(0.07, 2);
    for (const [x, y] of [EYE_LEFT, EYE_RIGHT]) {
      expect(x).toBeGreaterThan(BLINK_BOX[0] + 20);
      expect(x).toBeLessThan(BLINK_BOX[0] + BLINK_BOX[2] - 20);
      expect(y).toBeGreaterThan(BLINK_BOX[1] + 10);
      expect(y).toBeLessThan(BLINK_BOX[1] + BLINK_BOX[3] - 10);
    }
    // The raised finger is not part of the blink.
    expect(FINGER[0]).toBeGreaterThan(BLINK_BOX[0] + BLINK_BOX[2]);
  });

  it("can be tapped from the ears to the cushion, and the words stay above the ears", () => {
    expect(inside(CAT_HIT)).toBe(true);
    expect(CAT_HIT[1]).toBeLessThanOrEqual(EAR_TOP[1]);
    expect(FINGER[0]).toBeLessThan(CAT_HIT[0] + CAT_HIT[2]);
    expect(WORDS_BOTTOM * FRAME.h).toBeLessThan(EAR_TOP[1]);
    expect(WORDS_BOTTOM).toBeGreaterThan(0.3);
  });

  it("waits 4 to 7 seconds between blinks, the same for the same names", () => {
    const waits = blinkWaits("Jake|Emma");
    for (const w of waits) {
      expect(w).toBeGreaterThanOrEqual(4000);
      expect(w).toBeLessThanOrEqual(7000);
    }
    expect(blinkWaits("Jake|Emma")).toEqual(waits);
    expect(blinkWaits("Dani|Lucía")).not.toEqual(waits);
  });
});

describe("the words", () => {
  it("falls back to straight-faced lines in the gift's language, with the name filled in", () => {
    const en = wordsFor(empty, "en", "Emma");
    expect(en.buildup).toEqual(["Emma,", "there is something I have to tell you.", "I have waited a long time to say it."]);
    expect(en.punchline).toBe("That is all.");
    expect(en.kicker).toBe("(kidding. I love you.)");
    const es = wordsFor(empty, "es", "Lucía");
    expect(es.buildup).toEqual(["Lucía,", "tengo que decirte una cosa.", "Llevo mucho tiempo esperando para decírtela."]);
    expect(es.punchline).toBe("Eso es todo.");
    expect(es.kicker).toBe("(es broma. te quiero.)");
  });

  it("treats blank rows and blank fields as empty", () => {
    const w = wordsFor({ buildup: ["  ", ""], punchline: "   ", kicker: "" }, "en", "Sam");
    expect(w.buildup).toEqual(DEFAULTS.en.buildup.map((l) => fillName(l, "Sam")));
    expect(w.punchline).toBe(DEFAULTS.en.punchline);
  });

  it("keeps the sender's own lines, drops empty rows, and fills {name} anywhere it is written", () => {
    const w = wordsFor({ buildup: ["{name}.", "", "it is about {name}."], punchline: "Bye, {name}.", kicker: "({name}, kidding)" }, "en", " Ana ");
    expect(w.buildup).toEqual(["Ana.", "it is about Ana."]);
    expect(w.punchline).toBe("Bye, Ana.");
    expect(w.kicker).toBe("(Ana, kidding)");
  });

  it("has demo gifts that pass their own schema, four lines each", () => {
    for (const l of ["en", "es"] as const) {
      const parsed = fieldsSchema.safeParse(demoData[l].fields);
      expect(parsed.success, l).toBe(true);
      expect(demoData[l].fields.buildup).toHaveLength(4);
    }
  });
});
