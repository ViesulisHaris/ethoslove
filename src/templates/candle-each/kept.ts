import { hashString } from "../_shared/random";

/**
 * Which candles were lit, and whether they were blown out, kept for as long as the tab is: with
 * twenty-five people a reload cost twenty-five touches to get back.
 *
 * As the Advent Calendar's (../advent-calendar/kept.ts): in the tab's own sessionStorage, only on a
 * real gift's page, under a key worked out from the gift's two names and its notes' own keys, so it
 * says nothing of whose gift it is and never leaves the browser. Storage can be switched off, full or
 * missing: then nothing is kept and the cake opens dark, as it would anyway.
 */
export type KeptCake = { lit: string[]; blown: boolean };

export const keptKey = (names: string, noteKeys: readonly string[]) => `ethos-candles-${hashString(names).toString(36)}-${hashString(noteKeys.join("|")).toString(36)}`;

export function tabStore(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

/** What was kept for this cake, only as far as it still fits it: a candle whose note is still on it. */
export function recall(store: Storage | null, key: string, noteKeys: readonly string[]): KeptCake | null {
  if (!store) return null;
  try {
    const raw: unknown = JSON.parse(store.getItem(key) ?? "null");
    if (!raw || typeof raw !== "object") return null;
    const { lit, blown } = raw as Partial<Record<keyof KeptCake, unknown>>;
    const keys = Array.isArray(lit) ? [...new Set(lit.filter((k): k is string => typeof k === "string" && noteKeys.includes(k)))] : [];
    const out = blown === true;
    return keys.length || out ? { lit: keys, blown: out } : null;
  } catch {
    return null;
  }
}

/** Keeps where they have got to; a dark cake never blown is forgotten. */
export function keep(store: Storage | null, key: string, kept: KeptCake): void {
  if (!store) return;
  try {
    if (kept.lit.length || kept.blown) store.setItem(key, JSON.stringify(kept));
    else store.removeItem(key);
  } catch {
    // full, or switched off since: nothing is kept
  }
}
