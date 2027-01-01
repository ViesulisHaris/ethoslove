import "server-only";

import { getSupabaseServerClient } from "@/lib/supabase/server";
import { GIFTS_BUCKET, REACTIONS_BUCKET, isStoragePath, storageObjectKey } from "./assets";
import { lastChange } from "./last-change";
import type { Tables } from "@/lib/supabase/types";
import { UNSENT_DAYS, unsentPurchases } from "@/lib/commerce/unsent";
import { wayBackToGift } from "@/lib/commerce/way-back";
import { showsExtra, type HolidayExtra } from "@/lib/lifecycle/holiday-extras";

/**
 * What "My gifts" shows of each gift, here and in the app. The gift's contents (every word, photo and
 * note of it) stay in the database, but for its title, their name and its first photo: the list goes
 * to the browser whole, and read with `*` it carried every gift in full.
 */
const LIST_COLUMNS = "id, short_id, template_slug, status, locale, created_at, updated_at, published_at, unlock_at, title:data->>title, recipient_name:data->>recipientName, first_photo:data->photos->0->>url";

export type DashboardGift = Pick<Tables<"gifts">, "id" | "short_id" | "template_slug" | "status" | "locale" | "created_at" | "updated_at" | "published_at" | "unlock_at"> & {
  title: string;
  stats: { opens: number; uniqueViewers: number; avgWatchPct: number; reactions: number; lastOpenedAt: string | null };
  /** Signed URL for the first photo, if any. */
  thumbnail: string | null;
  recipientName: string;
};

export async function listMyGifts(userId: string): Promise<DashboardGift[]> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return [];
  const [{ data: gifts }, { data: stats }] = await Promise.all([
    supabase.from("gifts").select(LIST_COLUMNS).eq("user_id", userId).neq("status", "archived").order("updated_at", { ascending: false }),
    supabase.from("gift_stats").select("*"),
  ]);
  if (!gifts) return [];
  const statMap = new Map((stats ?? []).map((s) => [s.gift_id, s]));

  const firstPaths = gifts.map((g) => (g.first_photo && isStoragePath(g.first_photo) ? g.first_photo : null));
  const toSign = firstPaths.filter((p): p is string => Boolean(p));
  const signedMap: Record<string, string> = {};
  if (toSign.length) {
    const { data: signed } = await supabase.storage.from(GIFTS_BUCKET).createSignedUrls(toSign.map(storageObjectKey), 3600);
    signed?.forEach((row, i) => {
      if (row.signedUrl) signedMap[toSign[i]] = row.signedUrl;
    });
  }

  return gifts.map(({ first_photo, recipient_name, title, ...g }, i) => {
    const s = statMap.get(g.id);
    return {
      ...g,
      title: title ?? "",
      stats: { opens: Number(s?.opens ?? 0), uniqueViewers: Number(s?.unique_viewers ?? 0), avgWatchPct: Number(s?.avg_watch_pct ?? 0), reactions: Number(s?.reactions ?? 0), lastOpenedAt: s?.last_opened_at ?? null },
      thumbnail: firstPaths[i] ? (signedMap[firstPaths[i]!] ?? null) : (first_photo ?? null),
      recipientName: recipient_name ?? "",
    };
  });
}

export type ReactionRow = Tables<"reactions"> & { audioUrl: string | null };

/** The owner's gift on its own, or null: what the print page needs, without the opens and reactions. */
export async function getMyGift(userId: string, giftId: string): Promise<Tables<"gifts"> | null> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase.from("gifts").select("*").eq("id", giftId).eq("user_id", userId).single();
  return data;
}

export async function getGiftDetail(userId: string, giftId: string) {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return null;
  // All at once: row-level security shows the opens and reactions of one's own gifts only, so for
  // anyone else's they come back empty, and nothing of them is returned without the gift.
  const [gift, { data: stat }, { data: reactions }, { data: views }] = await Promise.all([
    getMyGift(userId, giftId),
    supabase.from("gift_stats").select("*").eq("gift_id", giftId).maybeSingle(),
    supabase.from("reactions").select("*").eq("gift_id", giftId).order("created_at", { ascending: false }).limit(100),
    supabase.from("gift_views").select("opened_at, device, watch_pct").eq("gift_id", giftId).order("opened_at", { ascending: false }).limit(2000),
  ]);
  if (!gift) return null;
  const audioPaths = (reactions ?? []).map((r) => r.audio_path).filter((p): p is string => Boolean(p));
  const audioMap: Record<string, string> = {};
  if (audioPaths.length) {
    const { data: signed } = await supabase.storage.from(REACTIONS_BUCKET).createSignedUrls(audioPaths.map((p) => p.replace(`${REACTIONS_BUCKET}/`, "")), 3600);
    signed?.forEach((row, i) => {
      if (row.signedUrl) audioMap[audioPaths[i]] = row.signedUrl;
    });
  }
  return {
    gift,
    stats: { opens: Number(stat?.opens ?? 0), uniqueViewers: Number(stat?.unique_viewers ?? 0), avgWatchPct: Number(stat?.avg_watch_pct ?? 0), reactions: Number(stat?.reactions ?? 0) },
    reactions: (reactions ?? []).map((r) => ({ ...r, audioUrl: r.audio_path ? (audioMap[r.audio_path] ?? null) : null })) as ReactionRow[],
    views: views ?? [],
  };
}

/**
 * The holiday extra this gift came with (lib/lifecycle/holiday-extras.ts), or null: the stamp a publish
 * left (or, sent paid while the switch was off, what its row says: sentWithExtra), on a gift that is
 * out, while the build gives extras, and while the owner still holds the unlock it was paid with (a
 * refunded gift keeps its stamp but is offered nothing). The unlock is asked only of a gift that has the
 * extra, so the dashboard's other gifts cost nothing.
 */
export async function holidayExtraOf(
  userId: string,
  gift: Pick<Tables<"gifts">, "template_slug" | "status" | "data" | "created_at" | "published_at" | "watermark">,
): Promise<HolidayExtra | null> {
  const extra = showsExtra(gift);
  if (!extra) return null;
  const supabase = await getSupabaseServerClient();
  if (!supabase) return null;
  const { data: unlocked } = await supabase.rpc("has_template_unlock", { p_user: userId, p_slug: gift.template_slug });
  return unlocked ? extra : null;
}

/**
 * The account page's purchases list is what was paid, and what was refunded since (docs/MEMBERSHIP.md
 * 4.2: each paid invoice is a line). A checkout left without paying stays a pending row for good,
 * since nothing marks it expired, and listed it read as a second charge waiting under the paid one.
 */
const LISTED_PURCHASES = ["paid", "refunded"] as const;

/** Templates paid for and not sent yet (lib/commerce/unsent.ts), newest first, each with the way back to its gift: My gifts' "one step left". */
export async function listPaidUnsent(userId: string): Promise<{ slug: string; href: string }[]> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return [];
  const since = new Date(Date.now() - UNSENT_DAYS * 86_400_000).toISOString();
  const [{ data: purchases }, { data: sent }] = await Promise.all([
    supabase.from("purchases").select("template_slugs, created_at, store, stripe_session_id").eq("user_id", userId).eq("status", "paid").eq("product", "single").gte("created_at", since),
    supabase.from("gifts").select("template_slug, status, updated_at, storage_pruned_at").eq("user_id", userId).in("status", ["live", "scheduled"]),
  ]);
  return Promise.all(
    unsentPurchases(purchases ?? [], (sent ?? []).map((gift) => ({ ...gift, updated_at: lastChange(gift) }))).map(async (purchase) => ({
      slug: purchase.template_slugs[0],
      href: await wayBackToGift(supabase, { ...purchase, user_id: userId }),
    })),
  );
}

export async function listMyPurchases(userId: string) {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return { purchases: [], unlocks: [] };
  const [{ data: purchases }, { data: unlocks }] = await Promise.all([
    supabase.from("purchases").select("*").eq("user_id", userId).in("status", [...LISTED_PURCHASES]).order("created_at", { ascending: false }),
    supabase.from("template_unlocks").select("*").eq("user_id", userId),
  ]);
  return { purchases: purchases ?? [], unlocks: unlocks ?? [] };
}
