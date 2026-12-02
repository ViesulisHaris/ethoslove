import type { ProductId } from "@/lib/pricing/products";

/**
 * What a creator's code takes off: the buyer who types it (or arrives through the creator's link,
 * which carries the same code) pays this much less, and the creator is credited with the sale.
 * Pure and shared, so the pay sheet shows exactly what checkout charges.
 */
export const CREATOR_DISCOUNT_PCT = 15;

/**
 * The products the code takes money off: gifts and game packs, paid once. Not Ethos for Two (its
 * tickbox quotes its price, and a subscription takes no discounts on the shared Stripe account), not
 * a gift card (a voucher's VAT is still open with the accountant) and not the upgrade (its price is
 * already what the buyer has left to pay).
 */
const DISCOUNTED: readonly ProductId[] = ["single", "pick3", "everything", "extras", "pack"];

export const creatorDiscounts = (product: ProductId): boolean => DISCOUNTED.includes(product);

/** One line's amount with the code, in minor units. Every line is rounded on its own, as checkout charges them. */
export function creatorPrice(minor: number, pct: number = CREATOR_DISCOUNT_PCT): number {
  return Math.round((minor * (100 - pct)) / 100);
}
