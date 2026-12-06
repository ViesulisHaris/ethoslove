/**
 * A draft whose name boxes are still empty. The editor sends "" for a name not written yet, the
 * gift's rules ask for at least one character, and so a draft was refused ("Couldn't save") on every
 * keystroke until both names were in: write the letter first and nothing reached the server. Seen in
 * the refusal log on 6 Dec 2026, one sender refused 35 times in a quarter of an hour.
 * An empty name is a name not written yet: it is left out of what is stored, as a new draft has none.
 */
const NAMES = ["recipientName", "senderName"] as const;

export function withoutEmptyNames(data: unknown): unknown {
  if (!data || typeof data !== "object" || Array.isArray(data)) return data;
  const copy = { ...(data as Record<string, unknown>) };
  for (const key of NAMES) if (typeof copy[key] === "string" && !(copy[key] as string).trim()) delete copy[key];
  return copy;
}

/** The names a gift that is already out must keep: recipients read them. */
export function missingNames(data: { recipientName?: string; senderName?: string }): string[] {
  return NAMES.filter((key) => !data[key]?.trim());
}
