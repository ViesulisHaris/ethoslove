/**
 * A gift's optional pieces while they are still unfinished. The editor's switches store a piece the
 * moment they are turned on ("Surprise" stores `{ text: "" }`), the gift's rules refuse a piece that
 * is not complete, and one refused piece used to refuse the whole gift: a draft stopped saving
 * ("Couldn't save") and a publish answered "Publishing failed" with the checklist all ticked. Seen in
 * the refusal log on 7 Dec 2026, the night a song's long artist line had done the same to a buyer.
 */
export const EXTRA_PARTS = ["music", "voiceNote", "video", "countdown", "surprise", "dedication", "unwrap"] as const;
export type ExtraPart = (typeof EXTRA_PARTS)[number];

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** A surprise with nothing written in it is a surprise not added: it is left out, on a save and on a publish. */
export function withoutBlankSurprise(data: unknown): unknown {
  if (!isObject(data)) return data;
  const surprise = data.surprise;
  if (!isObject(surprise) || typeof surprise.text !== "string" || surprise.text.trim()) return data;
  const copy = { ...data };
  delete copy.surprise;
  return copy;
}

/**
 * For a draft: the gift without the optional pieces the rules refuse right now, so the rest of it is
 * saved. `problems` are the refused paths ("surprise.text"). Null when anything else is refused (a
 * name too long, a broken photo list): that is still an error, as it was.
 */
export function withoutRefusedExtras(data: unknown, problems: string[]): { data: unknown; dropped: ExtraPart[] } | null {
  if (!isObject(data) || problems.length === 0) return null;
  const heads = [...new Set(problems.map((path) => path.split(".")[0]))];
  if (!heads.every((head): head is ExtraPart => (EXTRA_PARTS as readonly string[]).includes(head))) return null;
  const copy = { ...data };
  for (const head of heads) delete copy[head];
  return { data: copy, dropped: heads };
}

/** Which part of the gift a refused path belongs to, for telling the sender what to look at; null for a template's own fields and anything unnamed. */
export const NAMED_PARTS = [...EXTRA_PARTS, "photos", "message", "title"] as const;
export type NamedPart = (typeof NAMED_PARTS)[number];

export function refusedPart(problems: string[] | undefined): NamedPart | null {
  for (const path of problems ?? []) {
    const head = path.split(".")[0];
    if ((NAMED_PARTS as readonly string[]).includes(head)) return head as NamedPart;
  }
  return null;
}
