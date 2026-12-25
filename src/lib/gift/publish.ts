import type { z } from "zod";
import type { GiftData } from "@/lib/gift/schema";
import type { TemplateManifest } from "@/templates/types";
import { isStoragePath } from "./assets";
import { FREE_NOTE_MAX_CHARS, NOTE_PHOTOS_MAX, noteCanBeFree, noteLength, noteRules } from "./free-tier";
import { isKnownMusic } from "./music";

export type Entitlement = {
  /** User owns this template (or Everything). */
  unlocked: boolean;
  /**
   * User holds "a note with photos" for this template (hasPhotosUnlock, lib/pricing/products.ts): a
   * note may carry up to NOTE_PHOTOS_MAX photos. Nothing else changes: the footer and the free
   * length stay, and every other extra still needs the template's unlock.
   */
  photos?: boolean;
  /**
   * User holds group cards for this template (hasGroupUnlock, lib/pricing/products.ts): their own
   * "group:" row. Everything's "*" does not count. Needed to send a gift that carries contributions.
   */
  group?: boolean;
};

export type PublishDecision =
  | { ok: true; watermark: boolean; isPremium: boolean }
  | { ok: false; reason: "payment_required" | "not_ready"; problems?: string[]; needs?: "group" };

/**
 * Pure publish rules — unit tested, shared by the server action and the publish sheet.
 *
 * Free templates publish for free with a watermark. Any unlock (the template or "Everything")
 * removes the watermark and lifts limits. Premium templates need an unlock, except for a free reply:
 * someone who received a paid premium gift sends one back in that template for free, and it then
 * goes out like a free template, footer on, extras still paid (`freeReply` is only ever set once the
 * server has checked the reply's token, lib/commerce/free-reply.ts). A creator-campaign gift goes out
 * the same way (`campaign`, set by the server only for a running grant that covers the template,
 * lib/commerce/campaign-rules.ts). A gift that carries contributions is a group card, and needs the
 * group unlock on top of whatever else it needs (src/lib/group).
 */
export function decidePublish(
  manifest: TemplateManifest,
  data: GiftData,
  entitlement: Entitlement,
  options: { removeWatermark: boolean; schedule: boolean; password: boolean; freeReply?: boolean; campaign?: boolean; fieldsSchema?: z.ZodType },
): PublishDecision {
  const problems = readinessProblems(manifest, data, options.fieldsSchema);
  if (problems.length > 0) return { ok: false, reason: "not_ready", problems };

  const left = leftToPay(manifest, data, entitlement, options);
  // `needs` tells the publish sheet to show the group card's own price.
  if (left === "group") return { ok: false, reason: "payment_required", needs: "group" };
  if (left) return { ok: false, reason: "payment_required" };

  return { ok: true, watermark: !entitlement.unlocked, isPremium: manifest.tier === "premium" };
}

/**
 * What a gift still costs an account with this entitlement, finished or not: the template's unlock,
 * the group card's own, or nothing. decidePublish asks it of the account that sends; the send screen
 * also asks it of another account this browser has paid with (components/editor/paid-elsewhere.tsx).
 */
export function leftToPay(
  manifest: TemplateManifest,
  data: GiftData,
  entitlement: Entitlement,
  options: { removeWatermark: boolean; schedule: boolean; password: boolean; freeReply?: boolean; campaign?: boolean },
): "unlock" | "group" | null {
  // A group card (a gift carrying what other people added, on a template made for it) needs the
  // group unlock, which nothing else stands in for: not the template's own unlock, not Everything, not
  // a free reply or a campaign.
  if (manifest.features.group && (data.contributions?.length ?? 0) > 0 && !entitlement.group) return "group";
  if (entitlement.unlocked) return null;
  const premiumTemplate = manifest.tier === "premium" && !options.freeReply && !options.campaign;
  const paid =
    premiumTemplate || options.removeWatermark || options.schedule || options.password || premiumExtras(data, { note: noteRules(manifest, data), photosOwned: entitlement.photos }).length > 0;
  return paid ? "unlock" : null;
}

/**
 * Whether a gift ready (two more gifts, lib/commerce/gift-credits.ts) may be used on this publish,
 * in the order the server decides it (app/actions/gift.ts publishGift): only when the sender asked
 * (`useGift`), the template isn't theirs already, no free reply and no campaign grant covers it,
 * publishing would otherwise need payment, and the same gift with the template unlocked would go out
 * (`asUnlocked`). So a gift ready is never spent on a gift that is free anyway, already unlocked, or
 * still unfinished (a missing name, too many photos): those are refused or sent as before.
 */
export function mayUseGiftReady(input: {
  useGift: boolean;
  unlocked: boolean;
  freeReply: boolean;
  campaign: boolean;
  /** Publishing as things stand needs payment (decidePublish's payment_required, or the old-gift rule). */
  needsPayment: boolean;
  /** decidePublish's answer for the same gift with the template unlocked. */
  asUnlocked: PublishDecision | null;
}): boolean {
  if (!input.useGift || input.unlocked || input.freeReply || input.campaign) return false;
  return input.needsPayment && input.asUnlocked?.ok === true;
}

/**
 * decidePublish's answer with one more rule on top: once the note is for everyone, a free gift from
 * before it that is given a new photo needs the unlock (oldFreeGiftAddsPhotos, ./free-tier). The
 * server refuses that edit; the publish sheet uses this so it shows the pay panel instead of an error.
 */
export function withOldGiftRule(decision: PublishDecision, addsPhotosToOldGift: boolean, unlocked: boolean): PublishDecision {
  return decision.ok && addsPhotosToOldGift && !unlocked ? { ok: false, reason: "payment_required" } : decision;
}

/**
 * "song" is no longer the real song: Apple's previews may not be sold, so a song from the catalogue
 * is free on every gift (see ./music). It now stands only for music from somewhere that is none of
 * ours — not our library, not the sender's upload, not an Apple preview — which the editor never
 * produces, so hosting someone else's audio behind a free gift still takes an unlock.
 */
export type PremiumExtra = "song" | "video" | "voiceNote" | "morePhotos" | "unwrap" | "photos" | "longLetter";

/** What premiumExtras looks at: the content, and for a note the letter itself. */
export type ExtrasContent = Pick<GiftData, "music" | "video" | "voiceNote" | "photos" | "unwrap"> & { message?: string };

/**
 * Content-level extras that need an unlock on any template (the free tier stays a real gift, these are the upsell).
 * "unwrap" is a date or a trip wrapped inside the gift: on a premium template it comes with the
 * template's unlock like everything else, and on The Letter or Constellations "Make it special" adds it.
 *
 * `note` is for a gift whose free version is the short note (noteRules, ./free-tier): there every
 * photo is "photos" and a letter past the free length is "longLetter", in place of "morePhotos".
 * `photosOwned` is for an account that holds "a note with photos": up to NOTE_PHOTOS_MAX photos
 * are then part of the note, and only more than that is "photos".
 */
export function premiumExtras(data: ExtrasContent, rules: { note?: boolean; photosOwned?: boolean } = {}): PremiumExtra[] {
  const extras: PremiumExtra[] = [];
  if (data.music && !isKnownMusic(data.music)) extras.push("song");
  if (data.video) extras.push("video");
  if (data.voiceNote) extras.push("voiceNote");
  if (rules.note) {
    if (data.photos.length > (rules.photosOwned ? NOTE_PHOTOS_MAX : 0)) extras.push("photos");
    if (noteLength(data.message ?? "") > FREE_NOTE_MAX_CHARS) extras.push("longLetter");
  } else if (data.photos.length > 10) extras.push("morePhotos");
  if (data.unwrap) extras.push("unwrap");
  return extras;
}

/**
 * Editing a gift that is already live or scheduled must not sneak premium content past the
 * paywall: anything that would have needed an unlock at publish time needs one now too. A free
 * reply (`freeReply`, from the free_replies row it holds) may be edited in its own template.
 */
export function liveEditNeedsUnlock(
  manifest: TemplateManifest,
  data: ExtrasContent & { freeTier?: unknown },
  row: { hasSchedule: boolean; hasPassword: boolean; watermark: boolean; freeReply?: boolean; photosOwned?: boolean },
): boolean {
  return (
    (manifest.tier === "premium" && !row.freeReply) ||
    premiumExtras(data, { note: noteRules(manifest, data), photosOwned: row.photosOwned }).length > 0 ||
    row.hasSchedule ||
    row.hasPassword ||
    !row.watermark
  );
}

/**
 * Human-readable blockers, keyed for translation on the client. With the template's `fieldsSchema`,
 * its own fields count too, as "fields.<key>": publishing parses the whole gift with that schema
 * (app/actions/gift.ts), so a Fortune Cookie with no fortunes could be paid for and then refused.
 */
export function readinessProblems(manifest: TemplateManifest, data: GiftData, fieldsSchema?: z.ZodType): string[] {
  const problems: string[] = [];
  if (!data.recipientName.trim()) problems.push("recipientName");
  if (!data.senderName.trim()) problems.push("senderName");
  if (!data.message.trim()) problems.push("message");
  if (fieldsSchema) problems.push(...fieldProblems(fieldsSchema, data.fields).map((problem) => `fields.${problem.key}`));
  // A note goes out with no photos at all (./free-tier), where the template can stand without them;
  // one built from photos keeps its minimum, and so has no free version.
  if (data.photos.length < (noteRules(manifest, data) && noteCanBeFree(manifest) ? 0 : manifest.features.photos.min)) problems.push("photosMin");
  if (data.photos.length > manifest.features.photos.max) problems.push("photosMax");
  if (data.photos.some((p) => !isStoragePath(p.url) && !p.url.startsWith("http"))) problems.push("uploadsPending");
  if (data.music?.source === "upload" && !isStoragePath(data.music.url) && !data.music.url.startsWith("http")) problems.push("uploadsPending");
  if (data.video && !isStoragePath(data.video.url) && !data.video.url.startsWith("http")) problems.push("uploadsPending");
  if (data.voiceNote && !isStoragePath(data.voiceNote.url) && !data.voiceNote.url.startsWith("http")) problems.push("uploadsPending");
  // A group card's template says how many notes it can be sent with and how long one may be.
  const group = manifest.features.group;
  if (group) {
    const notes = data.contributions ?? [];
    if (notes.length < group.min) problems.push("contributionsMin");
    if (notes.length > group.max) problems.push("contributionsMax");
    if (notes.some((item) => Array.from(item.note).length > group.noteMax)) problems.push("contributionNote");
  }
  return Array.from(new Set(problems));
}

/**
 * What one of the template's own fields still needs, the way the checklist says it: `more` (a list
 * under its minimum, `count` being that minimum), `fewer` (over its maximum), `fill` (left empty),
 * `emptyItem` (a blank line in a list) or `fix` (anything else). One per field: its first issue.
 */
export type FieldProblem = { key: string; need: "more" | "fewer" | "fill" | "emptyItem" | "fix"; count?: number };

type Issue = z.ZodError["issues"][number];

function needOf(issue: Issue): Pick<FieldProblem, "need" | "count"> {
  const whole = issue.path.length <= 1;
  if (issue.code === "too_small" && issue.origin === "array" && whole) return { need: "more", count: Number(issue.minimum) };
  if (issue.code === "too_big" && issue.origin === "array" && whole) return { need: "fewer", count: Number(issue.maximum) };
  if (issue.code === "too_small" && issue.origin === "string") return { need: whole ? "fill" : "emptyItem" };
  if (issue.code === "invalid_type" && whole) return { need: "fill" };
  return { need: "fix" };
}

/** The template's own fields that its schema refuses, as publishing would (see readinessProblems). */
export function fieldProblems(fieldsSchema: z.ZodType, fields: unknown): FieldProblem[] {
  const parsed = fieldsSchema.safeParse(fields ?? {});
  if (parsed.success) return [];
  const found = new Map<string, FieldProblem>();
  for (const issue of parsed.error.issues) {
    const key = issue.path.length > 0 ? String(issue.path[0]) : "";
    if (!found.has(key)) found.set(key, { key, ...needOf(issue) });
  }
  return [...found.values()];
}

/**
 * The template's must-haves: what a new gift of it doesn't meet yet (Fortune Cookie's three
 * fortunes, Text Thread's two messages), so the checklist lists them from the start and ticks them
 * off. Zod 4 hands a default back without checking it, so the defaults are parsed a second time.
 */
export function fieldMustHaves(fieldsSchema: z.ZodType): FieldProblem[] {
  const blank = fieldsSchema.safeParse({});
  return fieldProblems(fieldsSchema, blank.success ? blank.data : {});
}
