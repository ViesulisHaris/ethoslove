import { describe, expect, it } from "vitest";
import { BUTTON_HIT, COVER_HIT, DEFAULTS, LABEL_BOX, LABEL_LINE_HEIGHT, LABEL_QUAD, LABEL_START, TAPE_BOX, TAPE_QUAD, after, fitLabel, tapeSize, textWidth, wordsFor } from "@/templates/do-not-press/scene";
import { FRAME, FRAMES } from "@/templates/do-not-press/art-map";
import { fieldsSchema } from "@/templates/do-not-press/schema";
import { demoData } from "@/templates/do-not-press/demo-data";

/** Does a fitted label sit inside 92% of the plate's width and 78% of its height? */
function fits(text: string) {
  const fit = fitLabel(text);
  const widest = Math.max(...fit.lines.map((l) => textWidth(l) * fit.size));
  const tall = fit.lines.length * fit.size * LABEL_LINE_HEIGHT;
  return { fit, widest, tall };
}

describe("the plate's words", () => {
  it("cuts DO NOT PRESS on one line, at the starting size", () => {
    const { fit, widest, tall } = fits("DO NOT PRESS");
    expect(fit.lines).toEqual(["DO NOT PRESS"]);
    expect(fit.size).toBeCloseTo(LABEL_START, 6);
    expect(widest).toBeLessThanOrEqual(LABEL_BOX.w * 0.92 + 1e-6);
    expect(tall).toBeLessThanOrEqual(LABEL_BOX.h * 0.78 + 1e-6);
  });

  it("keeps 6, 14 and 26 characters inside the plate, splitting only when one line would fall under 55% of the start", () => {
    for (const text of ["EMMA.!", "YOU NEVER LIST", "I SAID DO NOT PRESS, EMMA."]) {
      expect(text.length === 6 || text.length === 14 || text.length === 26).toBe(true);
      const { fit, widest, tall } = fits(text);
      expect(widest, text).toBeLessThanOrEqual(LABEL_BOX.w * 0.92 + 1e-6);
      expect(tall, text).toBeLessThanOrEqual(LABEL_BOX.h * 0.78 + 1e-6);
      if (fit.lines.length === 2) {
        // Split because one line was too small, into two lines of about the same length.
        const one = Math.min((LABEL_BOX.w * 0.92) / textWidth(text), (LABEL_BOX.h * 0.78) / LABEL_LINE_HEIGHT);
        expect(one, text).toBeLessThan(LABEL_START * 0.55);
        const [a, b] = fit.lines.map(textWidth);
        expect(Math.max(a, b) / Math.min(a, b), text).toBeLessThan(1.6);
        expect(fit.lines.join(" ")).toBe(text);
      } else {
        expect(fit.size, text).toBeGreaterThanOrEqual(LABEL_START * 0.55);
      }
    }
    expect(fitLabel("EMMA.!").lines).toHaveLength(1);
    expect(fitLabel("YOU NEVER LIST").lines).toHaveLength(1);
    expect(fitLabel("I SAID DO NOT PRESS, EMMA.").lines).toHaveLength(2);
  });

  it("never splits a single word, and shrinks it instead", () => {
    const fit = fitLabel("AAAAAAAAAAAAAAAAAAAAAAAAAA");
    expect(fit.lines).toHaveLength(1);
    expect(textWidth(fit.lines[0]) * fit.size).toBeLessThanOrEqual(LABEL_BOX.w * 0.92 + 1e-6);
  });

  it("gives the tape's note a size that fits its strip", () => {
    for (const text of ["(I mean it, Emma)", "(va en serio, Carla)", "x".repeat(26)]) {
      const size = tapeSize(text);
      expect(size).toBeGreaterThan(8);
      expect(size).toBeLessThanOrEqual(TAPE_BOX.h * 0.8);
      expect(size * text.length * 0.5).toBeLessThanOrEqual(TAPE_BOX.w * 0.94 + 1e-6);
    }
  });
});

describe("the presses", () => {
  it("counts the warnings, turns the lamps red from the last-but-one and puts the lights out after the last", () => {
    const n = 4;
    expect(after(0, n)).toMatchObject({ phase: "armed", label: -1, alarm: false, up: "open" });
    expect(after(1, n)).toMatchObject({ phase: "pressing", label: 0, alarm: false, down: "down", up: "open" });
    expect(after(2, n)).toMatchObject({ phase: "pressing", label: 1, alarm: false, down: "down", up: "open" });
    expect(after(3, n)).toMatchObject({ phase: "pressing", label: 2, alarm: true, down: "alarm-down", up: "alarm" });
    expect(after(4, n)).toMatchObject({ phase: "pressing", label: 3, alarm: true, down: "alarm-down", up: "alarm" });
    expect(after(5, n)).toMatchObject({ phase: "dark", label: -1, alarm: false, down: "off", up: "off" });
  });

  it("works for one warning and for five", () => {
    expect(after(1, 1)).toMatchObject({ phase: "pressing", label: 0, alarm: true });
    expect(after(2, 1).phase).toBe("dark");
    const alarms = [1, 2, 3, 4, 5].map((k) => after(k, 5).alarm);
    expect(alarms).toEqual([false, false, false, true, true]);
    expect(after(6, 5).phase).toBe("dark");
    // Every frame it names exists.
    for (const n of [1, 2, 3, 4, 5]) for (let k = 0; k <= n + 1; k++) for (const f of [after(k, n).down, after(k, n).up]) expect(FRAMES).toContain(f);
  });
});

describe("the defaults", () => {
  it("are complete in both languages, with the name in capitals on the plate and as written on the tape", () => {
    const empty = fieldsSchema.parse({});
    const en = wordsFor(empty, "en", "Emma");
    expect(en.warnings).toEqual(["I SAID DO NOT PRESS", "EMMA.", "WHAT DID I JUST SAY", "LAST WARNING"]);
    expect(en.tape).toBe("(I mean it, Emma)");
    expect(en.final).toBe("Fine. I love you. That was the whole thing.");
    expect(en.start).toBe("DO NOT PRESS");
    const es = wordsFor(empty, "es", "Carla");
    expect(es.warnings).toEqual(["HE DICHO QUE NO PULSES", "CARLA.", "¿QUÉ ACABO DE DECIR?", "ÚLTIMO AVISO"]);
    expect(es.tape).toBe("(va en serio, Carla)");
    expect(es.final).toBe("Vale. Te quiero. Era solo eso.");
    expect(es.start).toBe("NO PULSAR");
    for (const d of Object.values(DEFAULTS)) for (const w of d.warnings) expect(w.replace("{NAME}", "x".repeat(12)).length).toBeLessThanOrEqual(26);
  });

  it("puts the sender's own words in capitals on the plate, skips empty rows and keeps five at most", () => {
    const w = wordsFor({ warnings: ["  stop  ", "", "{name}, really"], tape: "", final: "" }, "en", "Jo");
    expect(w.warnings).toEqual(["STOP", "JO, REALLY"]);
  });

  it("leave the name out, and the warning that is only the name, while there is no name yet", () => {
    const w = wordsFor(fieldsSchema.parse({}), "en", "  ");
    expect(w.warnings).toEqual(["I SAID DO NOT PRESS", "WHAT DID I JUST SAY", "LAST WARNING"]);
    expect(w.tape).toBe("(I mean it)");
    expect(wordsFor(fieldsSchema.parse({}), "es", "").tape).toBe("(va en serio)");
  });

  it("fit their own schema in both demos", () => {
    for (const l of ["en", "es"] as const) {
      const parsed = fieldsSchema.safeParse(demoData[l].fields);
      expect(parsed.success, l).toBe(true);
      expect(demoData[l].fields.warnings.length).toBeGreaterThan(0);
    }
  });
});

describe("where things are", () => {
  it("puts the plate, the tape, the button and the cover inside the frame, in that order down it", () => {
    const inside = ([x, y]: readonly [number, number]) => x >= 0 && x <= FRAME.w && y >= 0 && y <= FRAME.h;
    for (const p of [...LABEL_QUAD, ...TAPE_QUAD]) expect(inside(p)).toBe(true);
    expect(BUTTON_HIT.cy).toBeLessThan(LABEL_QUAD[0][1]);
    expect(LABEL_QUAD[3][1]).toBeLessThan(TAPE_QUAD[1][1]);
    expect(COVER_HIT[1]).toBeLessThan(BUTTON_HIT.cy - BUTTON_HIT.ry + 60);
    expect(COVER_HIT[1] + COVER_HIT[3]).toBeLessThan(LABEL_QUAD[1][1]);
  });
});
