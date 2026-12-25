import { describe, expect, it } from "vitest";
import { decidePublish, fieldMustHaves, fieldProblems, leftToPay, liveEditNeedsUnlock, mayUseGiftReady, premiumExtras, readinessProblems } from "@/lib/gift/publish";
import { manifest as letter } from "@/templates/the-letter/manifest";
import { fieldsSchema as letterSchema } from "@/templates/the-letter/schema";
import { fieldsSchema as cookieSchema } from "@/templates/fortune-cookie/schema";
import { fieldsSchema as threadSchema } from "@/templates/text-thread/schema";
import { SCHEMA_SLUGS, loadFieldsSchema } from "@/templates/schemas";
import type { GiftData } from "@/lib/gift/schema";

const photo = (url: string) => ({ id: url, url, width: 10, height: 10 });

const base: GiftData = {
  version: 1,
  templateSlug: "the-letter",
  locale: "en",
  title: "",
  recipientName: "Ana",
  senderName: "Marco",
  message: "Hi",
  messageStyle: "typewriter",
  photos: [photo("gifts/g1/a.webp")],
  accentColor: "#B23A2E",
  fontPairing: "editorial",
  showReactionCta: true,
  watermark: true,
  fields: {},
};

const premium = { ...letter, slug: "x", tier: "premium" as const };
const none = { removeWatermark: false, schedule: false, password: false };

describe("publish rules", () => {
  it("free template publishes free with a watermark", () => {
    expect(decidePublish(letter, base, { unlocked: false }, none)).toEqual({ ok: true, watermark: true, isPremium: false });
  });
  it("an unlock removes the watermark", () => {
    expect(decidePublish(letter, base, { unlocked: true }, none)).toEqual({ ok: true, watermark: false, isPremium: false });
  });
  it("premium features need an unlock", () => {
    expect(decidePublish(letter, base, { unlocked: false }, { ...none, schedule: true })).toEqual({ ok: false, reason: "payment_required" });
    expect(decidePublish(letter, base, { unlocked: false }, { ...none, password: true })).toEqual({ ok: false, reason: "payment_required" });
    expect(decidePublish(letter, base, { unlocked: false }, { ...none, removeWatermark: true })).toEqual({ ok: false, reason: "payment_required" });
    expect(decidePublish(premium, base, { unlocked: false }, none)).toEqual({ ok: false, reason: "payment_required" });
    expect(decidePublish(premium, base, { unlocked: true }, none)).toEqual({ ok: true, watermark: false, isPremium: true });
  });
  it("more than ten photos is a premium feature", () => {
    const many = { ...base, photos: Array.from({ length: 11 }, (_, i) => photo(`gifts/g/${i}.webp`)) };
    expect(decidePublish(letter, many, { unlocked: false }, none)).toEqual({ ok: false, reason: "payment_required" });
  });
  it("a real song is free on every gift: Apple's previews may not be sold", () => {
    const preview = "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview/p.m4a";
    const song = { ...base, music: { source: "catalog" as const, url: preview, title: "Perfect", artist: "Ed", provider: "itunes" as const, startAt: 0 } };
    expect(premiumExtras(song)).toEqual([]);
    expect(decidePublish(letter, song, { unlocked: false }, none)).toEqual({ ok: true, watermark: true, isPremium: false });
    // A live gift that already has one can be edited without an unlock too.
    expect(liveEditNeedsUnlock(letter, song, { hasSchedule: false, hasPassword: false, watermark: true })).toBe(false);
  });
  it("a video clip or a voice note is a premium extra on any template", () => {
    const clip = { ...base, video: { url: "gifts/g1/v.webm" } };
    expect(premiumExtras(clip)).toEqual(["video"]);
    const voice = { ...base, voiceNote: { url: "gifts/g1/vn.webm", duration: 12 } };
    expect(premiumExtras(voice)).toEqual(["voiceNote"]);
    expect(decidePublish(letter, voice, { unlocked: false }, none)).toEqual({ ok: false, reason: "payment_required" });
    const lib = { ...base, music: { source: "library" as const, url: "/audio/library/first-light.mp3", trackId: "first-light", startAt: 0 } };
    expect(premiumExtras(lib)).toEqual([]);
    expect(readinessProblems(letter, { ...base, voiceNote: { url: "blob:x" } })).toContain("uploadsPending");
  });
  it("music from anywhere but our library, the sender's upload or Apple's catalogue still takes an unlock", () => {
    const preview = "https://audio-ssl.itunes.apple.com/itunes-assets/p.m4a";
    // A preview is a preview whatever the label says: free, and (see music.test) never looped.
    expect(premiumExtras({ ...base, music: { source: "library" as const, url: preview, startAt: 0 } })).toEqual([]);
    expect(premiumExtras({ ...base, music: { source: "upload" as const, url: preview, startAt: 0 } })).toEqual([]);
    expect(premiumExtras({ ...base, music: { source: "upload" as const, url: "gifts/g1/song.mp3", startAt: 0 } })).toEqual([]);
    expect(premiumExtras({ ...base, music: { source: "upload" as const, url: "idb:song", startAt: 0 } })).toEqual([]);
    // Someone else's audio, however it is labelled, is not ours to host behind a free gift.
    expect(premiumExtras({ ...base, music: { source: "catalog" as const, url: "https://audio.example/p.m4a", startAt: 0 } })).toEqual(["song"]);
    expect(premiumExtras({ ...base, music: { source: "library" as const, url: "https://audio.example/p.mp3", startAt: 0 } })).toEqual(["song"]);
    expect(premiumExtras({ ...base, music: { source: "catalog" as const, url: "http://audio-ssl.itunes.apple.com/p.m4a", startAt: 0 } })).toEqual(["song"]);
    expect(premiumExtras({ ...base, music: { source: "catalog" as const, url: "https://itunes.apple.com.evil.example/p.m4a", startAt: 0 } })).toEqual(["song"]);
  });
  it("edits to a live gift are held to the publish rules", () => {
    const plain = { hasSchedule: false, hasPassword: false, watermark: true };
    expect(liveEditNeedsUnlock(letter, base, plain)).toBe(false);
    expect(liveEditNeedsUnlock(letter, { ...base, video: { url: "gifts/g/v.webm" } }, plain)).toBe(true);
    expect(liveEditNeedsUnlock(letter, { ...base, voiceNote: { url: "gifts/g/vn.webm" } }, plain)).toBe(true);
    expect(liveEditNeedsUnlock(letter, base, { ...plain, hasPassword: true })).toBe(true);
    expect(liveEditNeedsUnlock(letter, base, { ...plain, watermark: false })).toBe(true);
    expect(liveEditNeedsUnlock(premium, base, plain)).toBe(true);
  });
  it("blocks when uploads are pending or fields are missing", () => {
    expect(readinessProblems(letter, { ...base, photos: [photo("blob:x")] })).toContain("uploadsPending");
    expect(readinessProblems(letter, { ...base, message: "  " })).toContain("message");
    expect(readinessProblems(letter, { ...base, photos: [] })).toContain("photosMin");
    expect(decidePublish(letter, { ...base, photos: [] }, { unlocked: true }, none)).toMatchObject({ ok: false, reason: "not_ready" });
  });
});

// The send screen says "You've already paid for this one" of another account (components/editor/
// paid-elsewhere.tsx) only when this gift would cost nothing more there.
describe("what a gift still costs an account", () => {
  const note: GiftData = { ...base, freeTier: "note" };
  const unfinished: GiftData = { ...base, recipientName: "", senderName: "" };

  it("is nothing once the template is theirs, even while the gift is unfinished", () => {
    expect(leftToPay(premium, base, { unlocked: true }, none)).toBeNull();
    expect(leftToPay(premium, unfinished, { unlocked: true }, { removeWatermark: true, schedule: true, password: true })).toBeNull();
    expect(leftToPay(premium, unfinished, { unlocked: false }, none)).toBe("unlock");
  });

  it("is nothing for a note whose photos were paid for, unless something else in it is paid too", () => {
    expect(leftToPay(letter, note, { unlocked: false }, none)).toBe("unlock");
    expect(leftToPay(letter, note, { unlocked: false, photos: true }, none)).toBeNull();
    expect(leftToPay(letter, note, { unlocked: false, photos: true }, { ...none, schedule: true })).toBe("unlock");
    expect(leftToPay(letter, { ...note, video: { url: "gifts/g1/v.webm" } }, { unlocked: false, photos: true }, none)).toBe("unlock");
  });

  it("is the group card's own price for a card that carries notes, whatever else they hold", () => {
    const card = { ...premium, features: { ...premium.features, group: { min: 1, max: 25, noteMax: 140, photos: true } } } as unknown as typeof letter;
    const withNotes: GiftData = { ...base, contributions: [{ key: "k1", name: "Ana", note: "Hi" }] };
    expect(leftToPay(card, withNotes, { unlocked: true, photos: true }, none)).toBe("group");
    expect(leftToPay(card, withNotes, { unlocked: true, group: true }, none)).toBeNull();
    // The same card before anybody has written on it is a gift like any other.
    expect(leftToPay(card, base, { unlocked: true }, none)).toBeNull();
  });

  it("is what decidePublish asks for, once the gift is finished", () => {
    for (const entitlement of [{ unlocked: false }, { unlocked: true }, { unlocked: false, photos: true }])
      for (const manifest of [letter, premium])
        for (const data of [base, note])
          for (const options of [none, { ...none, password: true }])
            expect(decidePublish(manifest, data, entitlement, options).ok).toBe(leftToPay(manifest, data, entitlement, options) === null);
  });
});

describe("a template's own fields", () => {
  // Fortune Cookie was paid for with no fortunes, then refused at publish (fortunes: 3 to 20).
  const cookie = { ...letter, slug: "fortune-cookie", tier: "premium" as const };
  const withFortunes = (fortunes: string[]) => ({ ...base, templateSlug: "fortune-cookie", fields: { fortunes, table: "red" } });

  it("counts as not ready, before any payment, until the schema publishing uses accepts them", () => {
    const empty = withFortunes([]);
    expect(readinessProblems(cookie, empty, cookieSchema)).toEqual(["fields.fortunes"]);
    expect(decidePublish(cookie, empty, { unlocked: false }, { ...none, fieldsSchema: cookieSchema })).toEqual({ ok: false, reason: "not_ready", problems: ["fields.fortunes"] });
    expect(decidePublish(cookie, withFortunes(["a", "b", "c"]), { unlocked: false }, { ...none, fieldsSchema: cookieSchema })).toEqual({ ok: false, reason: "payment_required" });
    expect(decidePublish(cookie, withFortunes(["a", "b", "c"]), { unlocked: true }, { ...none, fieldsSchema: cookieSchema })).toMatchObject({ ok: true });
    // The server parses the whole gift itself first, so it leaves the schema out.
    expect(readinessProblems(cookie, empty)).toEqual([]);
  });

  it("says what each field still needs", () => {
    expect(fieldProblems(cookieSchema, { fortunes: [] })).toEqual([{ key: "fortunes", need: "more", count: 3 }]);
    expect(fieldProblems(cookieSchema, { fortunes: ["a", "  ", "c"] })).toEqual([{ key: "fortunes", need: "emptyItem" }]);
    expect(fieldProblems(cookieSchema, { fortunes: Array.from({ length: 21 }, (_, i) => `f${i}`) })).toEqual([{ key: "fortunes", need: "fewer", count: 20 }]);
    expect(fieldProblems(cookieSchema, { fortunes: ["a", "b", "c"], table: "gold" })).toEqual([{ key: "table", need: "fix" }]);
    expect(fieldProblems(cookieSchema, { fortunes: ["a", "b", "c"] })).toEqual([]);
  });

  it("lists a new gift's must-haves: the defaults a template starts with aren't always enough", () => {
    expect(fieldMustHaves(cookieSchema)).toEqual([{ key: "fortunes", need: "more", count: 3 }]);
    expect(fieldMustHaves(threadSchema)).toEqual([{ key: "lines", need: "more", count: 2 }]);
    expect(fieldMustHaves(letterSchema)).toEqual([]);
  });

  it("covers every premium template whose new gift couldn't be sent as it starts", async () => {
    const blocked: string[] = [];
    for (const slug of SCHEMA_SLUGS) {
      const schema = await loadFieldsSchema(slug);
      if (schema && fieldMustHaves(schema).length > 0) blocked.push(slug);
    }
    // Each of these now shows its must-have in the checklist and can't be paid for until it's met.
    expect(blocked.sort()).toEqual(["fortune-cookie", "jar-of-reasons", "paper-crane", "picnic", "text-thread"]);
  });
});

describe("mayUseGiftReady: when a gift from two more gifts is used on a publish", () => {
  const paid = { useGift: true, unlocked: false, freeReply: false, campaign: false, needsPayment: true, asUnlocked: { ok: true as const, watermark: false, isPremium: true } };

  it("is used only when asked, needed, and enough", () => {
    expect(mayUseGiftReady(paid)).toBe(true);
    expect(mayUseGiftReady({ ...paid, useGift: false })).toBe(false);
  });

  it("is never used on a template already held, or on a gift that would go out free", () => {
    expect(mayUseGiftReady({ ...paid, unlocked: true })).toBe(false);
    expect(mayUseGiftReady({ ...paid, needsPayment: false })).toBe(false);
  });

  it("is never used where a free reply or a creator's grant covers the gift", () => {
    expect(mayUseGiftReady({ ...paid, freeReply: true })).toBe(false);
    expect(mayUseGiftReady({ ...paid, campaign: true })).toBe(false);
  });

  it("is never used when the gift still couldn't go out unlocked (a missing name, too many photos)", () => {
    expect(mayUseGiftReady({ ...paid, asUnlocked: { ok: false, reason: "not_ready", problems: ["recipientName"] } })).toBe(false);
    expect(mayUseGiftReady({ ...paid, asUnlocked: null })).toBe(false);
  });

  it("covers what decidePublish asks payment for, in its own order", () => {
    // A premium template, finished: payment needed, and unlocked it goes out without the footer.
    const asIs = decidePublish(premium, base, { unlocked: false }, none);
    const asUnlocked = decidePublish(premium, base, { unlocked: true }, none);
    expect(asIs).toEqual({ ok: false, reason: "payment_required" });
    expect(mayUseGiftReady({ ...paid, needsPayment: !asIs.ok && asIs.reason === "payment_required", asUnlocked })).toBe(true);
    // The same gift without a name: not ready either way, so no gift is used.
    const unnamed = { ...base, recipientName: "" };
    const notReady = decidePublish(premium, unnamed, { unlocked: false }, none);
    expect(notReady).toMatchObject({ ok: false, reason: "not_ready" });
    expect(mayUseGiftReady({ ...paid, needsPayment: !notReady.ok && notReady.reason === "payment_required", asUnlocked: decidePublish(premium, unnamed, { unlocked: true }, none) })).toBe(false);
    // A free template with nothing paid in it: free, so nothing is used.
    const free = decidePublish(letter, base, { unlocked: false }, none);
    expect(free.ok).toBe(true);
    expect(mayUseGiftReady({ ...paid, needsPayment: !free.ok })).toBe(false);
  });
});
