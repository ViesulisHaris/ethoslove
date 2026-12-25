import { maskEmail } from "@/lib/auth/mask-email";
import { hasPhotosUnlock, hasUnlock } from "@/lib/pricing/products";
import { unique, type Db } from "./db";

/** What another account holds of a template: enough to say on the send screen, never whose it is. */
export type PaidElsewhere = {
  /** The account's address, masked (lib/auth/mask-email.ts). */
  email: string;
  /** It holds the template, by its own unlock or Everything's; false when only "a note with photos" on it. */
  unlocked: boolean;
};

/**
 * Of the payments a browser remembers (lib/editor/paid-here.ts), the newest whose account isn't the
 * one signed in and still holds this template; null when there is none. It is the account that is
 * asked, not the payment: a refund takes its rows away, and Everything covers every template.
 */
export async function paidElsewhere(db: Db, { purchases, slug, userId }: { purchases: string[]; slug: string; userId: string | null }): Promise<PaidElsewhere | null> {
  const { data: paid } = await db.from("purchases").select("user_id").in("id", purchases).eq("status", "paid").order("created_at", { ascending: false });
  const accounts = unique((paid ?? []).flatMap((purchase) => (purchase.user_id && purchase.user_id !== userId ? [purchase.user_id] : [])));
  if (accounts.length === 0) return null;
  const { data: rows } = await db.from("template_unlocks").select("user_id, template_slug").in("user_id", accounts);
  for (const account of accounts) {
    const held = (rows ?? []).flatMap((row) => (row.user_id === account ? [row.template_slug] : []));
    if (!hasPhotosUnlock(held, slug)) continue;
    const { data: profile } = await db.from("profiles").select("email").eq("id", account).maybeSingle();
    if (profile?.email) return { email: maskEmail(profile.email), unlocked: hasUnlock(held, slug) };
  }
  return null;
}
