import type { Db } from "./db";

/**
 * A creator's own sales page (/creators/stats): every sale made with their code or through their
 * link, as it lands, so they can see we count honestly without asking us. Never who bought: a sale is
 * its date, what was bought, what was paid and whether it was refunded. The creator's own purchases
 * are left out, as the payout report leaves them out (scripts/creator-payouts.mjs), so the two agree.
 * What it shows as earned is an estimate on the price paid; the payout report takes VAT and partial
 * refunds out with Stripe's figures, so the payout can only be the same or lower.
 */
export type CreatorSale = { at: string; product: string; kind: string | null; amount: number; currency: string; discount: number; refunded: boolean };

export type CreatorMonth = {
  /** "2026-12" */
  month: string;
  sales: number;
  refunded: number;
  /** What buyers paid for the sales that stand, by currency, in minor units. */
  paid: Record<string, number>;
  /** The creator's share of that, by currency, before VAT comes out. */
  earned: Record<string, number>;
};

export type CreatorStats = { code: string; name: string; commissionPct: number; active: boolean; sales: CreatorSale[]; months: CreatorMonth[] };

/** How far back the page looks. */
export const CREATOR_STATS_MONTHS = 12;

/** Groups sales by calendar month (UTC), newest first. Pure, so the sums are unit tested. */
export function creatorMonths(sales: CreatorSale[], commissionPct: number): CreatorMonth[] {
  const months = new Map<string, CreatorMonth>();
  for (const sale of sales) {
    const key = sale.at.slice(0, 7);
    const m = months.get(key) ?? { month: key, sales: 0, refunded: 0, paid: {}, earned: {} };
    if (sale.refunded) m.refunded += 1;
    else {
      m.sales += 1;
      m.paid[sale.currency] = (m.paid[sale.currency] ?? 0) + sale.amount;
      // Per sale, rounded to the cent, as the payout report adds them up.
      m.earned[sale.currency] = (m.earned[sale.currency] ?? 0) + Math.round((sale.amount * commissionPct) / 100);
    }
    months.set(key, m);
  }
  return [...months.values()].sort((a, b) => b.month.localeCompare(a.month));
}

/** Everything the page shows for one creator, or null when there is no such creator. */
export async function creatorStats(db: Db, code: string, now: number = Date.now()): Promise<CreatorStats | null> {
  const { data: creator } = await db.from("creators").select("code, name, contact, commission_pct, active").eq("code", code.toUpperCase()).maybeSingle();
  if (!creator) return null;
  const since = new Date(now);
  since.setUTCDate(1);
  since.setUTCMonth(since.getUTCMonth() - (CREATOR_STATS_MONTHS - 1));
  const { data: rows } = await db
    .from("purchases")
    .select("created_at, product, kind, amount, currency, status, discount_amount, user_id")
    .eq("creator_code", creator.code)
    .in("status", ["paid", "refunded"])
    .gte("created_at", since.toISOString())
    .order("created_at", { ascending: false })
    .limit(2000);
  const all = rows ?? [];

  // The creator's own purchases, by their account email, as the payout report finds them.
  const contact = creator.contact?.trim().toLowerCase();
  const buyers = [...new Set(all.map((r) => r.user_id).filter((id): id is string => Boolean(id)))];
  const own = new Set<string>();
  if (contact && buyers.length) {
    for (let i = 0; i < buyers.length; i += 200) {
      const { data } = await db.from("profiles").select("id, email").in("id", buyers.slice(i, i + 200));
      for (const p of data ?? []) if (p.email?.trim().toLowerCase() === contact) own.add(p.id);
    }
  }

  const sales: CreatorSale[] = all
    .filter((r) => !(r.user_id && own.has(r.user_id)))
    .map((r) => ({
      at: r.created_at,
      product: r.product,
      kind: r.kind ?? null,
      amount: r.amount,
      currency: r.currency,
      discount: r.discount_amount ?? 0,
      refunded: r.status === "refunded",
    }));
  return { code: creator.code, name: creator.name, commissionPct: creator.commission_pct, active: creator.active, sales, months: creatorMonths(sales, creator.commission_pct) };
}
