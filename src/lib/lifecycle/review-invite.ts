import "server-only";

import { emailKey } from "@/lib/lifecycle/links";
import { optedOut } from "@/lib/email/optouts";
import { missingTable } from "@/lib/lifecycle/date-letter-store";
import type { Db } from "@/lib/commerce/db";

/**
 * The request for a review (api/cron/review-invites, every hour): a day after a buyer's gift goes out,
 * Trustpilot is told about them once, and Trustpilot sends its own invitation to review Ethos. Told
 * how: one email to the business's Trustpilot address carrying the buyer's address, name, language and
 * purchase reference (emails/review.tsx; Trustpilot's "Automatic Feedback Service"). An invitation
 * Trustpilot sends itself is the only free kind whose reviews it marks verified. Once per account,
 * ever: the row in review_invites (migration 0028) is the claim, taken before the email goes and given
 * back when it doesn't.
 *
 * Who is named: the account that owns the gift, when it has paid for something (a purchase with
 * status paid: the invitation thanks them for a purchase) and has a monthly_ideas row that isn't
 * stopped (off_at null). That row is the site's record that this person was told on the send screen
 * (or ticked a box) that Ethos emails them after a gift; no row, or a stopped one, means no invitation
 * either. Never an address on the unsubscribe list, or a profile without an address.
 *
 * Every eligible buyer is named, whatever their gift or their mood: Trustpilot forbids choosing.
 * It ships switched off: the switch is in ./review-flag.ts.
 */

const HOUR = 3_600_000;
/** A day after the gift went out. */
export const REVIEW_AFTER_MS = 24 * HOUR;
/** The job runs hourly, so each gift is seen by about six runs; the claim makes it go once. */
export const REVIEW_UNTIL_MS = 30 * HOUR;
export const REVIEW_BATCH = 200;

type Locale = "en" | "es";
export type ReviewGift = { id: string; userId: string; status: string; publishedAt: number | null; unlockAt: number | null };
export type ReviewContact = { email: string; locale: Locale; name: string | null };
/** What Trustpilot is told about one buyer. */
export type ReviewAsk = { to: string; locale: Locale; name: string | null; referenceId: string; onceKey: string };

/** When a gift went out: when it was published, or when it opens if it was scheduled for later. Null: never published. */
export function wentOutAt(gift: Pick<ReviewGift, "publishedAt" | "unlockAt">): number | null {
  if (gift.publishedAt === null) return null;
  return gift.unlockAt !== null && gift.unlockAt > gift.publishedAt ? gift.unlockAt : gift.publishedAt;
}

/** Went out between 24 and 30 hours ago, and still live. */
export function isReviewDue(gift: ReviewGift, now: number): boolean {
  const at = wentOutAt(gift);
  return gift.status === "live" && at !== null && now - at >= REVIEW_AFTER_MS && now - at <= REVIEW_UNTIL_MS;
}

export interface ReviewInviteStore {
  /** Live gifts published, or opening, between `from` and `to` (ms): the window is checked again by the job. */
  gifts(from: number, to: number, limit: number): Promise<ReviewGift[]>;
  /** Of these accounts, the ones with a monthly_ideas row that isn't stopped. Throws when it can't be told. */
  told(userIds: string[]): Promise<Set<string>>;
  /** Of these accounts, the ones that have paid for something, each with its latest paid purchase's id. Throws when it can't be told. */
  bought(userIds: string[]): Promise<Map<string, string>>;
  /** Of these accounts, the ones already asked (a review_invites row). Throws when it can't be told. */
  asked(userIds: string[]): Promise<Set<string>>;
  contact(userId: string): Promise<ReviewContact | null>;
  /** True when the address asked for no optional email (or it can't be told). */
  optedOut(email: string): Promise<boolean>;
  /** Writes the account's review_invites row: true only when this run wrote it. */
  claim(userId: string, giftId: string): Promise<boolean>;
  /** The email didn't go: the row is deleted, so a later run tries again. */
  release(userId: string): Promise<void>;
}

export type ReviewInviteRun = {
  store: ReviewInviteStore;
  /** The switch (reviewInvitesOn): off, nothing is read. */
  on: boolean;
  /** Tells Trustpilot. `onceKey` names the email for Resend, per account, so it can only go once. */
  send: (args: ReviewAsk) => Promise<boolean>;
  now: number;
  inTime: () => boolean;
  pause: () => Promise<void>;
};

export async function sendReviewInvites(run: ReviewInviteRun): Promise<{ sent: number; failed: number; deferred: number }> {
  let sent = 0;
  let failed = 0;
  let deferred = 0;
  if (!run.on) return { sent, failed, deferred };
  const rows = (await run.store.gifts(run.now - REVIEW_UNTIL_MS, run.now - REVIEW_AFTER_MS, REVIEW_BATCH)).filter((g) => isReviewDue(g, run.now));
  if (rows.length === 0) return { sent, failed, deferred };

  // One email per account: the gift that went out first.
  const first = new Map<string, ReviewGift>();
  for (const row of rows) {
    const held = first.get(row.userId);
    if (!held || wentOutAt(row)! < wentOutAt(held)!) first.set(row.userId, row);
  }
  const users = [...first.keys()];
  const [told, asked, bought] = await Promise.all([run.store.told(users), run.store.asked(users), run.store.bought(users)]);

  for (const gift of first.values()) {
    const referenceId = bought.get(gift.userId);
    if (!referenceId || !told.has(gift.userId) || asked.has(gift.userId)) continue;
    if (!run.inTime()) {
      deferred += 1;
      continue;
    }
    const contact = await run.store.contact(gift.userId);
    if (!contact) continue;
    if (await run.store.optedOut(contact.email)) continue;
    if (!(await run.store.claim(gift.userId, gift.id))) continue;
    const ok = await run.send({ to: contact.email, locale: contact.locale, name: contact.name, referenceId, onceKey: `review-invite/${gift.userId}` });
    if (ok) sent += 1;
    else {
      failed += 1;
      await run.store.release(gift.userId);
    }
    await run.pause();
  }
  return { sent, failed, deferred };
}

/** Whether migration 0028 has been applied. Any error other than a missing table: not there for this run either. */
export async function reviewTableThere(admin: Db): Promise<boolean> {
  const { error } = await admin.from("review_invites").select("user_id", { count: "exact", head: true });
  if (!error) return true;
  if (!missingTable(error)) console.error("[review-invites] table check failed", error.message);
  return false;
}

/**
 * The live store. It reads a gift's ids, status and two dates, never anything in it. Every read the
 * job decides on throws when it fails: a failed read is never taken for "told" or "not asked yet".
 */
export function supabaseReviewInviteStore(admin: Db): ReviewInviteStore {
  const iso = (ms: number) => new Date(ms).toISOString();
  const at = (v: string | null) => (v ? Date.parse(v) : null);
  return {
    async gifts(from, to, limit) {
      // Two reads: by the day it was published, and by the day a scheduled one opens.
      const [published, opened] = await Promise.all([
        admin.from("gifts").select("id, user_id, status, published_at, unlock_at").eq("status", "live").gte("published_at", iso(from)).lte("published_at", iso(to)).order("published_at", { ascending: true }).limit(limit),
        admin.from("gifts").select("id, user_id, status, published_at, unlock_at").eq("status", "live").gte("unlock_at", iso(from)).lte("unlock_at", iso(to)).order("unlock_at", { ascending: true }).limit(limit),
      ]);
      for (const r of [published, opened]) if (r.error) throw new Error(`gifts query failed: ${r.error.message}`);
      const byId = new Map<string, ReviewGift>();
      for (const g of [...(published.data ?? []), ...(opened.data ?? [])]) byId.set(g.id, { id: g.id, userId: g.user_id, status: g.status, publishedAt: at(g.published_at), unlockAt: at(g.unlock_at) });
      return [...byId.values()];
    },
    async told(userIds) {
      const { data, error } = await admin.from("monthly_ideas").select("user_id").in("user_id", userIds).is("off_at", null);
      if (error) throw new Error(`monthly ideas query failed: ${error.message}`);
      return new Set((data ?? []).map((r) => r.user_id));
    },
    async bought(userIds) {
      // Oldest first, so the map ends on each account's latest paid purchase.
      const { data, error } = await admin.from("purchases").select("id, user_id").in("user_id", userIds).eq("status", "paid").order("created_at", { ascending: true });
      if (error) throw new Error(`purchases query failed: ${error.message}`);
      const byUser = new Map<string, string>();
      for (const r of data ?? []) if (r.user_id) byUser.set(r.user_id, r.id);
      return byUser;
    },
    async asked(userIds) {
      const { data, error } = await admin.from("review_invites").select("user_id").in("user_id", userIds);
      if (error) throw new Error(`review invites query failed: ${error.message}`);
      return new Set((data ?? []).map((r) => r.user_id));
    },
    async contact(userId) {
      const { data } = await admin.from("profiles").select("email, locale, name").eq("id", userId).maybeSingle();
      return data?.email ? { email: data.email, locale: data.locale === "es" ? "es" : "en", name: data.name?.trim() || null } : null;
    },
    optedOut: async (email) => optedOut(admin, await emailKey(email)),
    async claim(userId, giftId) {
      // Insert, or nothing on a conflict: only the run that wrote the row gets it back.
      const { data, error } = await admin.from("review_invites").upsert({ user_id: userId, gift_id: giftId }, { onConflict: "user_id", ignoreDuplicates: true }).select("user_id");
      return !error && (data ?? []).length === 1;
    },
    async release(userId) {
      const { error } = await admin.from("review_invites").delete().eq("user_id", userId);
      if (error) console.error("[review-invites] couldn't give a claim back", error.message);
    },
  };
}
