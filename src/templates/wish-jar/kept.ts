import { hashString } from "../_shared/random";

/**
 * Which notes have been taken out of the jar and read, kept for as long as the tab is, so a reload does not fill the jar
 * again. As the Advent Calendar keeps its doors (../advent-calendar/kept.ts): only on a real gift's page, in the tab's own
 * sessionStorage, under a key worked out from the two names and the notes' own keys, holding nothing that says whose gift
 * it is. Storage switched off, full or missing: nothing is kept and the jar opens full.
 */

export const keptKey = (recipient: string, sender: string, noteKeys: readonly string[]) =>
  `ethos-wishjar-${hashString(`${recipient}|${sender}`).toString(36)}-${hashString(noteKeys.join("|")).toString(36)}`;

/** The tab's storage, or nothing where it cannot be reached. */
export function tabStore(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

/** The keys kept as read, as far as they are still notes in this jar. */
export function recall(store: Storage | null, key: string, noteKeys: readonly string[]): string[] {
  if (!store) return [];
  try {
    const raw: unknown = JSON.parse(store.getItem(key) ?? "null");
    if (!Array.isArray(raw)) return [];
    return [...new Set(raw.filter((k): k is string => typeof k === "string" && noteKeys.includes(k)))];
  } catch {
    return [];
  }
}

/** Keeps the notes read; a full jar is forgotten. */
export function keep(store: Storage | null, key: string, read: readonly string[]): void {
  if (!store) return;
  try {
    if (read.length) store.setItem(key, JSON.stringify(read));
    else store.removeItem(key);
  } catch {
    // full, or switched off since: nothing is kept
  }
}
