import "server-only";

import { resumedGift, resumePath, sendScreenPath } from "@/components/pricing/offers";
import { getStripe } from "@/lib/stripe/server";
import type { Db } from "./db";

/**
 * The editor's address for a gift paid for and not sent, for the "One step left" email and My gifts.
 * Which gift that was is written in one place: the address its checkout sent the buyer back to
 * (returnUrls, lib/stripe/line-items.ts). One opened by its id opens on its send screen, and waits. A
 * reply, and a gift made on the template's page, open there as they always have; so does a gift that
 * is gone, or can't be told: bought on Etsy, or Stripe doesn't answer.
 */
export async function wayBackToGift(
  db: Db,
  purchase: { user_id: string; template_slugs: string[]; stripe_session_id: string | null },
): Promise<string> {
  const slug = purchase.template_slugs[0];
  const paidFor = resumedGift(await returnAddress(purchase.stripe_session_id));
  if (paidFor?.slug !== slug) return resumePath(slug);
  if (!paidFor.gift) return resumePath(slug, paidFor.reply);
  const { data, error } = await db.from("gifts").select("id").eq("id", paidFor.gift).eq("user_id", purchase.user_id).eq("template_slug", slug).maybeSingle();
  // No answer doesn't mean it is gone: its own page finds out.
  return data || error ? sendScreenPath(slug, paidFor.gift) : resumePath(slug);
}

/** The page a checkout sent its buyer back to. Null without one, or when Stripe hasn't said in 3 s: somebody waits for this. */
async function returnAddress(sessionId: string | null): Promise<string | null> {
  const stripe = sessionId ? getStripe() : null;
  if (!sessionId || !stripe) return null;
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId, {}, { timeout: 3000, maxNetworkRetries: 0 });
    const back = session.success_url ?? session.return_url;
    return back ? new URL(back).searchParams.get("return") : null;
  } catch (error) {
    console.warn("[way back] checkout not read", sessionId, error instanceof Error ? error.message : error);
    return null;
  }
}
