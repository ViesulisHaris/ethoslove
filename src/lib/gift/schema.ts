import * as z from "zod";
import { MUSIC_TEXT_MAX, MUSIC_URL_MAX, clipText } from "./music-limits";
import { isSongThumbnail, parseSongLink } from "./song-link";
import { isUnwrapDay, isUnwrapImage, isUnwrapLink, UNWRAP_LIMITS, UNWRAP_TIME } from "./unwrap-rules";

export const GIFT_LOCALES = ["en", "es"] as const;
export type GiftLocale = (typeof GIFT_LOCALES)[number];

export const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}){1,2}$/;

export const giftPhotoSchema = z.object({
  id: z.string().min(1),
  url: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  caption: z.string().max(140).optional(),
  alt: z.string().max(200).optional(),
});

const catalogText = z.string().transform((value) => clipText(value, MUSIC_TEXT_MAX));

export const giftMusicSchema = z.object({
  /**
   * upload = the sender's file · library = bundled track (both play under the gift) ·
   * catalog = 30-second Apple preview of a real song, free, heard only on a tap (see ./music)
   */
  source: z.enum(["upload", "library", "catalog"]),
  url: z.string().min(1),
  trackId: z.string().optional(),
  // Names come from a catalog that writes them as long as it likes: cut to fit, never refused
  // (./music-limits). A cover or a store link too long to keep is left out; the song stays.
  title: catalogText.optional(),
  artist: catalogText.optional(),
  artwork: z.string().max(MUSIC_URL_MAX).optional().catch(undefined),
  provider: z.enum(["itunes"]).optional(),
  /** Where the recipient can find the full song. */
  externalUrl: z.string().max(MUSIC_URL_MAX).optional().catch(undefined),
  /** Seconds into the track to start from. */
  startAt: z.number().min(0).default(0),
});

/** A short spoken message from the sender, played at the end. Premium. */
export const giftVoiceNoteSchema = z.object({
  url: z.string().min(1),
  /** Seconds. */
  duration: z.number().min(0).max(180).optional(),
});

export const giftVideoSchema = z.object({
  url: z.string().min(1),
  poster: z.string().optional(),
});

export const giftCountdownSchema = z.object({
  /** Absolute instant (ISO 8601 with offset). */
  targetAt: z.iso.datetime({ offset: true }),
  /** IANA zone, used for editing/display only. */
  timezone: z.string().min(1),
  label: z.string().max(80).optional(),
});

export const giftSurpriseSchema = z.object({
  text: z.string().min(1).max(600),
  reveal: z.enum(["tap", "hold", "shake"]).default("tap"),
});

/** "This song reminds me of you": a link out to the full song, shown on the end screen. Free. */
export const giftDedicationSchema = z.object({
  url: z.string().max(500).refine((url) => parseSongLink(url) !== null, "unsupported_link"),
  title: z.string().max(120).optional(),
  artist: z.string().max(120).optional(),
  /** The provider's cover or video thumbnail, saved in the editor so recipients never wait on a lookup. */
  thumbnail: z.string().max(500).refine(isSongThumbnail, "unsupported_thumbnail").optional(),
  /** The line above the song. Defaults to "this song reminds me of you". */
  note: z.string().max(80).optional(),
});

const unwrapDay = z.string().refine(isUnwrapDay, "invalid_day");
const unwrapImage = z.string().refine(isUnwrapImage, "unsupported_image");

export const giftUnwrapStopSchema = z.object({
  name: z.string().trim().min(1).max(UNWRAP_LIMITS.stopName),
  time: z.string().regex(UNWRAP_TIME).optional(),
  /** A kind of place from the dates map ("museum"), drawn as that kind's picture when there is no photo. */
  kind: z.string().max(UNWRAP_LIMITS.stopKind).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  image: unwrapImage.optional(),
  note: z.string().max(UNWRAP_LIMITS.stopNote).optional(),
});

export const giftUnwrapTripSchema = z.object({
  from: z.string().max(UNWRAP_LIMITS.place).optional(),
  to: z.string().trim().min(1).max(UNWRAP_LIMITS.place),
  depart: unwrapDay.optional(),
  back: unwrapDay.optional(),
  nights: z.number().int().min(1).max(UNWRAP_LIMITS.nights).optional(),
  mode: z.enum(["flight", "road", "train"]),
});

/**
 * "A surprise inside": a planned date or a trip, wrapped as a present under the gift's last words
 * and opened with a tap. Pictures and the link are held to an allow-list (./unwrap-rules), so a
 * gift can only ever load pictures from Wikimedia or this site, and only link to a plan or a trip.
 * Paid on the free templates, included on the premium ones (./publish).
 */
export const giftUnwrapSchema = z.object({
  kind: z.enum(["date", "trip"]),
  title: z.string().trim().min(1).max(UNWRAP_LIMITS.title),
  date: unwrapDay.optional(),
  /** Said instead of a day when there isn't one yet ("This spring"). */
  when: z.string().max(UNWRAP_LIMITS.when).optional(),
  city: z.string().max(UNWRAP_LIMITS.city).optional(),
  stops: z.array(giftUnwrapStopSchema).max(UNWRAP_LIMITS.stops).default([]),
  /** The cover: a trip's photograph. */
  image: unwrapImage.optional(),
  link: z.string().refine(isUnwrapLink, "unsupported_link").optional(),
  trip: giftUnwrapTripSchema.optional(),
});

/**
 * A group card: what the people the sender invited added through its link, once the sender has said
 * yes to each (src/lib/group). These are the ceilings for any template; a template that takes
 * contributions narrows them in its manifest (features.group).
 */
export const CONTRIBUTION_LIMITS = { max: 25, name: 24, note: 280 } as const;

export const giftContributionSchema = z.object({
  /** Made when the sender adds it to the gift: random, never a database id. What the gift calls this entry. */
  key: z.string().regex(/^[a-z0-9]{10}$/),
  name: z.string().trim().min(1).max(CONTRIBUTION_LIMITS.name),
  note: z.string().trim().min(1).max(CONTRIBUTION_LIMITS.note),
  photo: z.object({ url: z.string().min(1), width: z.number().int().positive(), height: z.number().int().positive() }).optional(),
});

export const FONT_PAIRINGS = ["editorial", "modern", "handwritten"] as const;

/** The screen a recipient taps to open the gift. "classic" is the plain name-and-hairline intro. */
/**
 * The order is the order they are offered in. The first six are the collage covers, made of real
 * cut-outs; the rest are the drawn set. A published gift stores its id, so ids are only ever added.
 */
export const COVER_IDS = ["lilies", "kisses", "cats", "party", "bluebell", "pressed", "gingham", "picnic", "polka", "birthday", "lovecore", "pearl", "garden", "mocha", "harvest", "starry", "snow", "spooky", "classic"] as const;
export type CoverId = (typeof COVER_IDS)[number];
export type FontPairing = (typeof FONT_PAIRINGS)[number];

/**
 * Fields every template understands. Template-specific data lives under `fields`
 * and is validated by the template's own schema (see createGiftSchema).
 */
export const giftDataBaseSchema = z.object({
  version: z.literal(1).default(1),
  templateSlug: z.string().min(1),
  locale: z.enum(GIFT_LOCALES).default("en"),
  title: z.string().max(80).default(""),
  recipientName: z.string().trim().min(1).max(40),
  senderName: z.string().trim().min(1).max(40),
  /** Constrained markdown: **bold**, *italic*, blank line = paragraph. */
  message: z.string().max(4000).default(""),
  messageStyle: z.enum(["typewriter", "fade"]).default("typewriter"),
  photos: z.array(giftPhotoSchema).max(20).default([]),
  music: giftMusicSchema.optional(),
  voiceNote: giftVoiceNoteSchema.optional(),
  video: giftVideoSchema.optional(),
  countdown: giftCountdownSchema.optional(),
  surprise: giftSurpriseSchema.optional(),
  dedication: giftDedicationSchema.optional(),
  unwrap: giftUnwrapSchema.optional(),
  accentColor: z.string().regex(HEX_COLOR).default("#E8604C"),
  fontPairing: z.enum(FONT_PAIRINGS).default("editorial"),
  cover: z.enum(COVER_IDS).optional(),
  showReactionCta: z.boolean().default(true),
  /** Set server-side from entitlements. Client-supplied values are ignored. */
  watermark: z.boolean().default(true),
  /**
   * The free version this gift is held to: "note" is words and a song, with photos and a long letter
   * paid (lib/gift/free-tier.ts). Absent: the rules it was made under. Set when the draft starts and
   * kept by the server once the gift is live.
   */
  freeTier: z.literal("note").optional(),
  /**
   * A group card's notes, in the order they are shown. Absent: not a group card. Only a template
   * that declares `features.group` draws them, and the server takes them off any other.
   */
  contributions: z
    .array(giftContributionSchema)
    .max(CONTRIBUTION_LIMITS.max)
    .refine((items) => new Set(items.map((item) => item.key)).size === items.length, "duplicate_key")
    .optional(),
  /**
   * The holiday extra this gift came with (lib/lifecycle/holiday-extras.ts): decided by the server at
   * the first publish and kept by it after. Client-supplied values are ignored.
   */
  holidayExtra: z.literal("tree-tag").optional(),
  fields: z.record(z.string(), z.unknown()).default({}),
});

export type GiftPhoto = z.infer<typeof giftPhotoSchema>;
export type GiftMusic = z.infer<typeof giftMusicSchema>;
export type GiftVideo = z.infer<typeof giftVideoSchema>;
export type GiftCountdown = z.infer<typeof giftCountdownSchema>;
export type GiftSurprise = z.infer<typeof giftSurpriseSchema>;
export type GiftDedication = z.infer<typeof giftDedicationSchema>;
export type GiftUnwrap = z.infer<typeof giftUnwrapSchema>;
export type GiftUnwrapStop = z.infer<typeof giftUnwrapStopSchema>;
export type GiftContribution = z.infer<typeof giftContributionSchema>;
export type GiftDataBase = z.infer<typeof giftDataBaseSchema>;

export type GiftData<TFields = Record<string, unknown>> = Omit<GiftDataBase, "fields"> & {
  fields: TFields;
};

/** Full schema for one template: base fields + that template's `fields`. */
export function createGiftSchema<TFields extends z.ZodType>(fields: TFields) {
  return giftDataBaseSchema.extend({ fields });
}

/** Parse untrusted JSON (localStorage draft, DB row) into GiftData, or null. */
export function parseGiftData<TFields extends z.ZodType>(
  fields: TFields,
  input: unknown,
): GiftData<z.output<TFields>> | null {
  const result = createGiftSchema(fields).safeParse(input);
  return result.success ? (result.data as GiftData<z.output<TFields>>) : null;
}
