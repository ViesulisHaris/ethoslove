"use client";

import { useEffect, useSyncExternalStore } from "react";
import { currentRef, setRef } from "@/lib/attribution/ref";
import { postJson } from "./requests";

/**
 * The creator code on the pay sheet: typed by the buyer, or filled in by the creator's personal link
 * (?ref=c-<code>), which carries the same code. Once the server knows the code, the sheet shows the
 * lower price and checkout charges it; the code travels to checkout as the ref, which checkout checks
 * again on its own. Held in memory for the tab, like the ref.
 */
export type CreatorCode = { code: string; pct: number };

let applied: CreatorCode | null = null;
/** Refs already asked about, so a link's code is checked once per tab. */
const asked = new Set<string>();
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export type ApplyError = "notFound" | "tooMany" | "generic";

/** Checks a code with the server and, when it is an active creator's, applies it. */
export async function applyCreatorCode(typed: string): Promise<{ ok: true } | { ok: false; error: ApplyError }> {
  const result = await postJson("/api/creators/code", { code: typed });
  const { code, ref, discountPct } = result.json;
  if (result.ok && typeof code === "string" && typeof ref === "string" && typeof discountPct === "number") {
    setRef(ref);
    asked.add(ref);
    applied = { code, pct: discountPct };
    emit();
    return { ok: true };
  }
  if (result.status === 429) return { ok: false, error: "tooMany" };
  return { ok: false, error: result.status === 404 || result.status === 400 ? "notFound" : "generic" };
}

/** Takes the code off: the price goes back to everyone's, and the creator isn't credited. */
export function removeCreatorCode(): void {
  if (applied && currentRef()?.startsWith("c-")) setRef(undefined);
  applied = null;
  emit();
}

/** The code in force, if any. A creator's link fills it in on its own, once the server has checked it. */
export function useCreatorCode(): CreatorCode | null {
  const code = useSyncExternalStore(subscribe, () => applied, () => null);
  useEffect(() => {
    const ref = currentRef();
    if (applied || !ref?.startsWith("c-") || asked.has(ref)) return;
    asked.add(ref);
    void applyCreatorCode(ref.slice(2));
  }, []);
  return code;
}
