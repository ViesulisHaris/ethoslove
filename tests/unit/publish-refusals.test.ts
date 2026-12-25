/**
 * What the send screen says when a gift didn't go out. The server answers with a code, which is for
 * the log ([gift-refused], app/actions/gift.ts). On 24 Dec 2026 a buyer read it instead: "Publishing
 * failed: not_found", ten times, with nothing to do about it. The sender gets a sentence that says
 * what to do, in their own language, whatever the code: one the server grows later, and a message
 * straight from the database, included.
 */
import { readFileSync } from "node:fs";
import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";
import { BRAND } from "@/config/brand";
import { REFUSALS, refusalOf } from "@/lib/gift/publish-refusals";
import en from "../../messages/en.json";
import es from "../../messages/es.json";

const read = (path: string) => readFileSync(path, "utf8");
/** Every code written in the publish action, the ones it passes on, and the send flow's own. */
const CODES = [
  ...new Set([...read("src/app/actions/gift.ts").matchAll(/error: "([a-z_]+)"/g)].map((m) => m[1])),
  "not_found",
  "unavailable",
  "payment_required",
  "not_ready",
  "no_gift",
  "unreachable",
];
const FROM_THE_DATABASE = ["canceling statement due to statement timeout", 'duplicate key value violates unique constraint "gifts_pkey"', ""];

const say = { en: createTranslator({ locale: "en", messages: en, namespace: "editor.publishSheet" }), es: createTranslator({ locale: "es", messages: es, namespace: "editor.publishSheet" }) };
const sentence = (locale: "en" | "es", error: string, out = false) => say[locale](`refused.${refusalOf(error, { out })}`, { email: BRAND.supportEmail });

describe("a gift that didn't go out", () => {
  it("found the codes to check", () => {
    expect(CODES).toEqual(expect.arrayContaining(["unauthenticated", "invalid_assets", "not_configured", "group_unavailable", "unknown_template"]));
  });

  it.each(["en", "es"] as const)("never shows its sender a code, in %s", (locale) => {
    for (const error of [...CODES, ...FROM_THE_DATABASE]) {
      for (const out of [false, true]) {
        const text = sentence(locale, error, out);
        expect(text.length, error).toBeGreaterThan(25);
        // A key next-intl couldn't find comes back as the key itself.
        expect(text, error).not.toContain("refused.");
        expect(text, error).not.toMatch(/[a-z]_[a-z]|[{}<>]/);
        if (error) expect(text, error).not.toContain(error);
      }
    }
  });

  it("says what to do where the sender can do something", () => {
    expect(refusalOf("unreachable", { out: false })).toBe("connection");
    expect(refusalOf("unauthenticated", { out: false })).toBe("signedOut");
    expect(refusalOf("invalid_assets", { out: false })).toBe("files");
    expect(refusalOf("not_ready", { out: false })).toBe("unfinished");
    expect(refusalOf("invalid_data", { out: false })).toBe("unfinished");
    // Anything else is ours: try again, and where to write.
    for (const error of ["unavailable", "no_gift", "something_new", ...FROM_THE_DATABASE]) expect(refusalOf(error, { out: false })).toBe("again");
  });

  it("says a gift that was already out is gone, and never says so of a draft: another try makes that one a new row", () => {
    expect(refusalOf("not_found", { out: true })).toBe("gone");
    expect(refusalOf("not_found", { out: false })).toBe("again");
  });

  it("has every sentence in both languages, each its own", () => {
    for (const messages of [en, es]) {
      const { refused } = messages.editor.publishSheet;
      expect(Object.keys(refused).sort()).toEqual([...REFUSALS].sort());
      expect(new Set(Object.values(refused)).size).toBe(REFUSALS.length);
    }
    for (const kind of REFUSALS) expect(en.editor.publishSheet.refused[kind]).not.toBe(es.editor.publishSheet.refused[kind]);
  });

  // Read from the source: the sheet needs a browser, and tests/unit has none.
  it("is what the send screen uses, with the send flow that repairs a lost draft (publish-lost-draft.test.ts)", () => {
    const sheet = read("src/components/editor/publish-sheet.tsx");
    expect(sheet).toContain("await sendGift(");
    expect(sheet).not.toMatch(/\bpublishGift\b/);
    expect(sheet).toContain("refusalOf(error");
    // Files this phone can't send again are the checklist's to name, each with its way out: no sentence over it.
    expect(sheet).toMatch(/if \(!result\.ok && result\.error === "files_missing"\) return;\n[\s\S]*setError\(result\.error\)/);
    for (const messages of [en, es]) expect(JSON.stringify(messages.editor.publishSheet)).not.toContain("{error}");
  });
});
