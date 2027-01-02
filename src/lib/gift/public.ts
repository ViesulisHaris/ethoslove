import "server-only";

import { unstable_cache } from "next/cache";
import type { GiftData, GiftLocale } from "@/lib/gift/schema";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { GIFTS_BUCKET, isStoragePath, storageObjectKey } from "./assets";
import { giftStoragePaths } from "./storage-paths";
import { withoutForeignMedia } from "./media-urls";

export type PublicGift = {
  id: string;
  shortId: string;
  templateSlug: string;
  locale: GiftLocale;
  status: "live" | "scheduled";
  unlockAt: string | null;
  timezone: string | null;
  watermark: boolean;
  unlocked: boolean;
  requiresPassword: boolean;
  passwordOk: boolean;
  recipientName: string;
  senderName: string;
  /** Only present when unlocked and the password (if any) matched. Asset paths already signed. */
  data: GiftData | null;
};

const SIGNED_TTL = 60 * 60 * 24 * 7;
const SIGNED_REVALIDATE = 60 * 60 * 24 * 6;

type SignedLinks = { at: number; map: Record<string, string> };

/** Links for a gift's files, or an error when Storage gave none or left some out. */
class LinksMissing extends Error {
  constructor(readonly map: Record<string, string>, message: string) {
    super(message);
  }
}

async function signLinks(paths: string[]): Promise<SignedLinks> {
  const admin = getSupabaseAdminClient();
  if (!admin) throw new LinksMissing({}, "not configured");
  const { data: signed, error } = await admin.storage.from(GIFTS_BUCKET).createSignedUrls(paths.map(storageObjectKey), SIGNED_TTL);
  const map: Record<string, string> = {};
  signed?.forEach((row, i) => {
    if (row.signedUrl) map[paths[i]] = row.signedUrl;
  });
  const missing = paths.length - Object.keys(map).length;
  if (missing) throw new LinksMissing(map, error?.message ?? `${missing} of ${paths.length} files not signed`);
  return { at: Date.now(), map };
}

// Only a full set is kept: an error is never cached. A few seconds of trouble in Storage used to be
// kept as "no links", and the gift's photos stayed away for six days.
const keptLinks = unstable_cache(signLinks, ["gift-signed-assets-v2"], { revalidate: SIGNED_REVALIDATE });

async function getSignedAssetUrlMap(asked: string[]): Promise<Record<string, string>> {
  const paths = Array.from(new Set(asked.filter(isStoragePath))).sort();
  if (paths.length === 0) return {};
  try {
    const kept = await keptLinks(paths);
    // Past its time the cache still answers once with what it had, while it fetches anew. Links made
    // over a week ago have run out, so a gift opened again after that gets new ones straight away.
    return Date.now() - kept.at < SIGNED_REVALIDATE * 1000 ? kept.map : (await signLinks(paths)).map;
  } catch (first) {
    // Once more, for a hiccup. What can be shown is shown, and the next opening asks again.
    try {
      return (await signLinks(paths)).map;
    } catch (e) {
      console.error(`[gift] files without a link: ${(e as Error).message}`);
      return { ...(first instanceof LinksMissing ? first.map : {}), ...(e instanceof LinksMissing ? e.map : {}) };
    }
  }
}

export type PublicGiftMeta = {
  locale: GiftLocale;
  recipientName: string;
  senderName: string;
  title: string | null;
  /** The template and its look, which pick the paper the link's share card is drawn on. */
  templateSlug: string | null;
  look: string | null;
};

/** Metadata read path: deliberately avoids signing or returning media URLs. */
export async function fetchPublicGiftMeta(shortId: string): Promise<PublicGiftMeta | null> {
  const admin = getSupabaseAdminClient();
  if (!admin) return null;
  const { data, error } = await admin
    .from("gifts")
    .select("locale, status, password_hash, data")
    .eq("short_id", shortId)
    .in("status", ["live", "scheduled"])
    .maybeSingle();
  if (error || !data) return null;
  const giftData = data.data && typeof data.data === "object" && !Array.isArray(data.data) ? (data.data as Record<string, unknown>) : {};
  const fields = giftData.fields && typeof giftData.fields === "object" ? (giftData.fields as Record<string, unknown>) : null;
  return {
    locale: data.locale === "es" ? "es" : "en",
    recipientName: String(giftData.recipientName ?? ""),
    senderName: String(giftData.senderName ?? ""),
    title: data.password_hash ? null : typeof giftData.title === "string" ? giftData.title : null,
    templateSlug: typeof giftData.templateSlug === "string" ? giftData.templateSlug : null,
    look: fields && typeof fields.look === "string" ? fields.look : null,
  };
}

/** The one server-side read path for recipients. Goes through the SECURITY DEFINER RPC. */
export async function fetchPublicGift(shortId: string, password?: string | null): Promise<PublicGift | null> {
  const admin = getSupabaseAdminClient();
  if (!admin) return null;
  const { data, error } = await admin.rpc("get_public_gift", { p_short_id: shortId, p_password: password ?? null });
  if (error || !data || typeof data !== "object") return null;
  const row = data as Record<string, unknown>;
  const gift: PublicGift = {
    id: String(row.id),
    shortId: String(row.shortId),
    templateSlug: String(row.templateSlug),
    locale: (row.locale === "es" ? "es" : "en") as GiftLocale,
    status: row.status === "scheduled" ? "scheduled" : "live",
    unlockAt: (row.unlockAt as string | null) ?? null,
    timezone: (row.timezone as string | null) ?? null,
    watermark: Boolean(row.watermark),
    unlocked: Boolean(row.unlocked),
    requiresPassword: Boolean(row.requiresPassword),
    passwordOk: Boolean(row.passwordOk),
    recipientName: String(row.recipientName ?? ""),
    senderName: String(row.senderName ?? ""),
    data: null,
  };
  // Render the row's template, the one the paywall checked, never a slug written inside the data.
  if (row.data && typeof row.data === "object")
    gift.data = await signAssets({ ...(row.data as GiftData), templateSlug: gift.templateSlug }, gift.watermark);
  return gift;
}

async function signAssets(stored: GiftData, watermark: boolean): Promise<GiftData> {
  // A media URL the gift may not hold never reaches the recipient's browser (lib/gift/media-urls.ts).
  const data = withoutForeignMedia(stored);
  const map = await getSignedAssetUrlMap(giftStoragePaths(data));
  return {
    ...data,
    watermark,
    photos: data.photos.map((p) => ({ ...p, url: map[p.url] ?? p.url })),
    music: data.music ? { ...data.music, url: map[data.music.url] ?? data.music.url } : undefined,
    video: data.video ? { url: map[data.video.url] ?? data.video.url, poster: data.video.poster ? (map[data.video.poster] ?? data.video.poster) : undefined } : undefined,
    voiceNote: data.voiceNote ? { ...data.voiceNote, url: map[data.voiceNote.url] ?? data.voiceNote.url } : undefined,
    // A group card's notes: each photo was copied into this gift's own folder when the sender added it.
    ...(data.contributions
      ? { contributions: data.contributions.map((item) => (item.photo ? { ...item, photo: { ...item.photo, url: map[item.photo.url] ?? item.photo.url } } : item)) }
      : {}),
  };
}

export function passwordCookieName(shortId: string): string {
  return `ethos_gift_${shortId}`;
}
