import { describe, expect, it } from "vitest";
import { giftDataBaseSchema, giftMusicSchema } from "@/lib/gift/schema";
import { MUSIC_TEXT_MAX, clipText, fitCatalogSong } from "@/lib/gift/music-limits";

/**
 * 6 Dec 2026: a buyer paid for a gift and could not publish it. Apple's catalog names a cast
 * recording's artists in full ("Leslie Odom, Jr., Anthony Ramos, Daveed Diggs, …", 160 characters),
 * the gift's rules stopped at 120, and every save and every publish with that song was refused.
 */
const CAST = "Leslie Odom, Jr., Anthony Ramos, Daveed Diggs, Okieriete Onaodowan, Lin-Manuel Miranda, Phillipa Soo, Christopher Jackson & Original Broadway Cast of Hamilton";
const MEDLEY = "The Greatest Showman (The Piano Medley): A Million Dreams / Never Enough / This Is Me / Rewrite the Stars / From Now On / The Greatest Show (Live)";

const song = (extra: Record<string, unknown> = {}) => ({
  source: "catalog",
  provider: "itunes",
  url: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview/v4/aa/bb/cc/preview.m4a",
  trackId: "1025212410",
  title: "Alexander Hamilton",
  artist: CAST,
  artwork: "https://is1-ssl.mzstatic.com/image/thumb/Music/v4/aa/bb/cc/cover.jpg/200x200bb.jpg",
  externalUrl: "https://music.apple.com/us/album/alexander-hamilton/1025210938?i=1025212410",
  startAt: 0,
  ...extra,
});

describe("a song whose names run long", () => {
  it("is long enough to have been refused", () => {
    expect(CAST.length).toBeGreaterThan(MUSIC_TEXT_MAX);
    expect(MEDLEY.length).toBeGreaterThan(MUSIC_TEXT_MAX);
  });

  it("is kept, with the artist line cut to fit", () => {
    const parsed = giftMusicSchema.safeParse(song());
    expect(parsed.success).toBe(true);
    expect(parsed.data?.artist).toBe(CAST.slice(0, MUSIC_TEXT_MAX));
    expect(parsed.data?.title).toBe("Alexander Hamilton");
  });

  it("is kept, with the title cut to fit", () => {
    const parsed = giftMusicSchema.safeParse(song({ title: MEDLEY, artist: "Costantino Carrara" }));
    expect(parsed.success).toBe(true);
    expect(parsed.data?.title).toHaveLength(MUSIC_TEXT_MAX);
  });

  it("does not stop a draft from saving", () => {
    const draft = giftDataBaseSchema.partial({ recipientName: true, senderName: true }).safeParse({ version: 1, templateSlug: "coquette", locale: "en", music: song() });
    expect(draft.success).toBe(true);
  });

  it("loses a cover or a store link too long to keep, never the song", () => {
    const long = `https://music.apple.com/us/album/${"a".repeat(520)}`;
    const parsed = giftMusicSchema.safeParse(song({ artwork: long, externalUrl: long }));
    expect(parsed.success).toBe(true);
    expect(parsed.data?.artwork).toBeUndefined();
    expect(parsed.data?.externalUrl).toBeUndefined();
    expect(parsed.data?.url).toContain("preview.m4a");
  });

  it("still refuses a song with no address or a source we do not have", () => {
    expect(giftMusicSchema.safeParse(song({ url: "" })).success).toBe(false);
    expect(giftMusicSchema.safeParse(song({ source: "radio" })).success).toBe(false);
  });
});

describe("cutting text to fit", () => {
  it("leaves short text alone", () => {
    expect(clipText("Clair de Lune", 120)).toBe("Clair de Lune");
  });

  it("never leaves half an emoji, which the database refuses", () => {
    const text = `${"a".repeat(119)}💛 more`;
    const cut = clipText(text, 120);
    expect(cut).toBe("a".repeat(119));
    expect(/[\uD800-\uDBFF]$/.test(cut)).toBe(false);
  });
});

describe("a song from the catalog search", () => {
  it("arrives already cut to what a gift can hold", () => {
    const fitted = fitCatalogSong({ id: "1", title: MEDLEY, artist: CAST, album: "x".repeat(300), artwork: "https://is1-ssl.mzstatic.com/a.jpg", previewUrl: "https://audio-ssl.itunes.apple.com/p.m4a", url: `https://music.apple.com/${"b".repeat(600)}` });
    expect(fitted.title).toHaveLength(MUSIC_TEXT_MAX);
    expect(fitted.artist).toHaveLength(MUSIC_TEXT_MAX);
    expect(fitted.album?.length).toBeLessThanOrEqual(MUSIC_TEXT_MAX);
    expect(fitted.url).toBe("");
    expect(fitted.previewUrl).toBe("https://audio-ssl.itunes.apple.com/p.m4a");
  });
});
