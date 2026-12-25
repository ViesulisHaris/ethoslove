/** What a try at a gift's password came to: POST /api/gift/[shortId]/unlock, by its status; null when no answer came. */
export type UnlockAnswer = "open" | "wrong" | "many" | "failed";

/** Only a word that was looked at is ever called wrong. Too many tries, and a try nobody answered, say so. */
export function unlockAnswer(status: number | null): UnlockAnswer {
  if (status === 200) return "open";
  if (status === 401) return "wrong";
  return status === 429 ? "many" : "failed";
}
