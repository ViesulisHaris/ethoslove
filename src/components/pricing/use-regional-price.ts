"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { Currency } from "@/lib/pricing/products";
import { REGIONAL_PRICE, regionalZoneCountry, type RegionalAmounts } from "@/lib/pricing/regional";

/**
 * The regional price for this visitor's pay sheet, if there is one (lib/pricing/regional.ts): asked of
 * the server once per page load, and only by a device whose time zone is in one of its countries, so
 * nobody else's page makes the request. `timeZone` goes with the checkout request, which checks it all
 * again; `forget` drops the price at once when checkout refuses it.
 */
export type RegionalPrice = { amounts: RegionalAmounts; timeZone: string };

let answer: Promise<RegionalPrice | null> | null = null;
let forgotten = false;
const listeners = new Set<() => void>();

function deviceZone(): string | null {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    return null;
  }
}

function ask(timeZone: string): Promise<RegionalPrice | null> {
  answer ??= fetch(`/api/regional-price?tz=${encodeURIComponent(timeZone)}`, { cache: "no-store", credentials: "same-origin" })
    .then((res) => (res.ok ? res.json() : null))
    .then((json: { active?: boolean; amounts?: Partial<RegionalPrice["amounts"]> } | null): RegionalPrice | null => {
      const { single, extras } = json?.amounts ?? {};
      return json?.active && typeof single === "number" && typeof extras === "number" ? { amounts: { single, extras }, timeZone } : null;
    })
    .catch(() => null);
  return answer;
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function useRegionalPrice(currency: Currency): { price: RegionalPrice | null; forget: () => void } {
  const gone = useSyncExternalStore(subscribe, () => forgotten, () => false);
  const [price, setPrice] = useState<RegionalPrice | null>(null);

  useEffect(() => {
    const timeZone = deviceZone();
    if (forgotten || currency !== REGIONAL_PRICE.currency || !timeZone || !regionalZoneCountry(timeZone)) return;
    let alive = true;
    void ask(timeZone).then((found) => {
      if (alive) setPrice(found);
    });
    return () => {
      alive = false;
    };
  }, [currency]);

  const forget = () => {
    forgotten = true;
    listeners.forEach((listener) => listener());
  };

  return { price: gone || currency !== REGIONAL_PRICE.currency ? null : price, forget };
}

/**
 * The same price for the editor's other lines and buttons about one gift (the note under the photos, the
 * offer to move to a premium template, the Letter's "keep your photos" step), so none of them names a
 * price the pay sheet doesn't. `amount` is what this visitor pays where the usual price is `listed`, and
 * `asks` is what a checkout request for it has to carry.
 */
export function useGiftPrice(currency: Currency) {
  const { price, forget } = useRegionalPrice(currency);
  const lower = (product: "single" | "extras", listed: number) => (price && price.amounts[product] < listed ? price : null);
  return {
    amount: (product: "single" | "extras", listed: number): number => lower(product, listed)?.amounts[product] ?? listed,
    asks: (product: "single" | "extras", listed: number): { regionalPrice?: true; timeZone?: string } => {
      const found = lower(product, listed);
      return found ? { regionalPrice: true, timeZone: found.timeZone } : {};
    },
    forget,
  };
}
