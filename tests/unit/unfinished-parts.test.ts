import { describe, expect, it } from "vitest";
import * as z from "zod";
import { createGiftSchema, giftDataBaseSchema } from "@/lib/gift/schema";
import { NAMED_PARTS, refusedPart, withoutBlankSurprise, withoutRefusedExtras } from "@/lib/gift/unfinished-parts";
import en from "../../messages/en.json";
import es from "../../messages/es.json";

const publishRules = createGiftSchema(z.object({}));
const draftRules = giftDataBaseSchema.partial({ recipientName: true, senderName: true });
const gift = (extra: Record<string, unknown> = {}) => ({ version: 1, templateSlug: "bouquet", locale: "en", recipientName: "Maya", senderName: "Leo", message: "Happy birthday.", fields: {}, ...extra });
const paths = (data: unknown) => {
  const parsed = draftRules.safeParse(data);
  return parsed.success ? [] : parsed.error.issues.map((issue) => issue.path.join("."));
};

describe("a surprise switched on and still empty", () => {
  // What the editor's switch stores the moment it is turned on.
  const justSwitchedOn = gift({ surprise: { text: "", reveal: "hold" } });

  it("was refused, and took the whole gift with it", () => {
    expect(paths(justSwitchedOn)).toEqual(["surprise.text"]);
    expect(publishRules.safeParse(justSwitchedOn).success).toBe(false);
  });

  it("is left out, and the gift saves and publishes without it", () => {
    const data = withoutBlankSurprise(justSwitchedOn);
    expect(data).not.toHaveProperty("surprise");
    expect(draftRules.safeParse(data).success).toBe(true);
    expect(publishRules.safeParse(data).success).toBe(true);
  });

  it("is kept once something is written in it", () => {
    const written = gift({ surprise: { text: "Look under your pillow.", reveal: "hold" } });
    expect(withoutBlankSurprise(written)).toBe(written);
  });
});

describe("a draft with an optional piece the rules refuse", () => {
  it("saves the rest of the gift", () => {
    const data = gift({ surprise: { text: "x".repeat(700), reveal: "hold" }, countdown: { targetAt: "not a date", timezone: "Europe/Riga" } });
    const problems = paths(data);
    expect(problems.length).toBeGreaterThan(0);
    const rest = withoutRefusedExtras(data, problems);
    expect(rest?.dropped.sort()).toEqual(["countdown", "surprise"]);
    const parsed = draftRules.safeParse(rest?.data);
    expect(parsed.success).toBe(true);
    expect(parsed.data?.message).toBe("Happy birthday.");
  });

  it("is still refused when what is wrong is not an optional piece", () => {
    const data = gift({ recipientName: "M".repeat(41), surprise: { text: "x".repeat(700), reveal: "hold" } });
    expect(withoutRefusedExtras(data, paths(data))).toBeNull();
    expect(withoutRefusedExtras(gift(), [])).toBeNull();
  });
});

describe("telling the sender which part was refused", () => {
  it("names the part a refused path belongs to", () => {
    expect(refusedPart(["music.artist"])).toBe("music");
    expect(refusedPart(["surprise.text"])).toBe("surprise");
    expect(refusedPart(["photos.2.caption"])).toBe("photos");
  });

  it("leaves a template's own fields and anything unnamed to the other messages", () => {
    expect(refusedPart(["fields.reasons"])).toBeNull();
    expect(refusedPart(["accentColor"])).toBeNull();
    expect(refusedPart(undefined)).toBeNull();
  });

  it("has words for every part, in both languages", () => {
    for (const messages of [en, es]) {
      const sheet = messages.editor.publishSheet as unknown as { errorPart: string; parts: Record<string, string> };
      expect(sheet.errorPart).toContain("{part}");
      for (const part of NAMED_PARTS) expect(sheet.parts[part], part).toBeTruthy();
    }
  });
});
