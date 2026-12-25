/**
 * Why a gift didn't go out, as something its sender can act on. The server answers with a code
 * (publishGift in app/actions/gift.ts, sendGift in lib/editor/send-gift.ts). The code stays in the
 * server log, "[gift-refused]"; the send screen shows the sentence at editor.publishSheet.refused in
 * messages/*.json. Until 25 Dec 2026 it showed the code: a buyer read "Publishing failed: not_found"
 * ten times.
 */
export const REFUSALS = ["again", "connection", "signedOut", "gone", "files", "password", "unfinished"] as const;
export type Refusal = (typeof REFUSALS)[number];

/** `out`: the gift was already out when they pressed the button (live or scheduled), not a draft. */
export function refusalOf(error: string, { out }: { out: boolean }): Refusal {
  switch (error) {
    case "unreachable":
      return "connection";
    case "unauthenticated":
      return "signedOut";
    // A draft whose row is gone goes out from a fresh one; one that still couldn't may well on the next try.
    case "not_found":
      return out ? "gone" : "again";
    case "invalid_assets":
      return "files";
    // Never sent without it in silence: the gift was meant to keep a password it doesn't have any more.
    case "password_gone":
      return "password";
    case "invalid_data":
    case "invalid_input":
    case "not_ready":
      return "unfinished";
    // Ours, and whatever comes later: nothing the sender can put right.
    default:
      return "again";
  }
}
