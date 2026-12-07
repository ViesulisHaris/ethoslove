import { hashString } from "../_shared/random";

/**
 * The page someone had got to, kept for as long as the tab is, so a reload or a tab the phone threw away opens the book
 * where it was left instead of at its cover. As the Advent Calendar keeps its doors (../advent-calendar/kept.ts): only on
 * a real gift's page, in the tab's own sessionStorage, under a key worked out from the two names and the notes' own
 * keys (another list of notes is another book), and nothing in it says whose gift it is.
 */
export const keptKey = (to: string, from: string, noteKeys: readonly string[]) => `ethos-book-${hashString(`${to}|${from}`).toString(36)}-${hashString(noteKeys.join("|")).toString(36)}`;

/** The tab's storage, or nothing where it cannot be reached (it throws in some private windows, and with site data blocked). */
export function tabStore(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

/** The page kept for this book, if it is still a page of it past the first. */
export function recall(store: Storage | null, key: string, pages: number): number | null {
  if (!store) return null;
  try {
    const raw: unknown = JSON.parse(store.getItem(key) ?? "null");
    const page = raw && typeof raw === "object" ? (raw as { page?: unknown }).page : undefined;
    return Number.isInteger(page) && (page as number) > 0 && (page as number) < pages ? (page as number) : null;
  } catch {
    return null;
  }
}

/** Keeps the page; the first page is forgotten (there is nothing to come back to). */
export function keep(store: Storage | null, key: string, page: number): void {
  if (!store) return;
  try {
    if (page > 0) store.setItem(key, JSON.stringify({ page }));
    else store.removeItem(key);
  } catch {
    // full, or switched off since: nothing is kept, and nothing else changes
  }
}
