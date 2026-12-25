import type { PaidElsewhere } from "@/lib/commerce/paid-elsewhere";

/**
 * Which payments were made in this browser: their purchase numbers, the newest first, and nothing
 * else (no address, no price, no gift). The page a payment comes back to writes them, and the send
 * screen asks the server with them whether another account already holds this template, so nobody
 * who paid with one address and is signed in with another is asked to pay again.
 */
export const PAID_HERE_KEY = "ethos:paid-here";
export const PAID_HERE_MAX = 10;

const PURCHASE_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function paidHere(): string[] {
  try {
    const kept: unknown = JSON.parse(window.localStorage.getItem(PAID_HERE_KEY) ?? "[]");
    return Array.isArray(kept) ? kept.filter((id): id is string => typeof id === "string" && PURCHASE_ID.test(id)).slice(0, PAID_HERE_MAX) : [];
  } catch {
    return [];
  }
}

export function rememberPaidHere(purchaseId: string): void {
  if (!PURCHASE_ID.test(purchaseId)) return;
  try {
    window.localStorage.setItem(PAID_HERE_KEY, JSON.stringify([purchaseId, ...paidHere().filter((id) => id !== purchaseId)].slice(0, PAID_HERE_MAX)));
  } catch {
    // A browser that keeps nothing: the send screen says nothing, as before.
  }
}

/** The server's answer (api/checkout/paid-elsewhere); null for "nothing", and for any failure: the pay panel then stays as it is. */
export async function askPaidElsewhere(purchases: string[], slug: string): Promise<PaidElsewhere | null> {
  try {
    const res = await fetch("/api/checkout/paid-elsewhere", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ purchases, slug }),
      cache: "no-store",
      credentials: "same-origin",
    });
    if (!res.ok) return null;
    const { paid } = (await res.json()) as { paid?: Partial<PaidElsewhere> | null };
    return paid && typeof paid.email === "string" ? { email: paid.email, unlocked: paid.unlocked === true } : null;
  } catch {
    return null;
  }
}
