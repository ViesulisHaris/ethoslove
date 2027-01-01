import { homeHeroFor } from "@/lib/attribution/landing";
import { LINKED, type LinkedPage } from "@/lib/linked-path";
import { hasSharePreview, readSharePreview } from "@/lib/share/links";

/**
 * Three pages say something different to whoever arrives through certain links: the front page opens
 * on the date ideas for a link made for Dates, /dates carries a shared place's preview tags, and
 * /pricing names the gift or opens the plan its link asks for. Reading the query inside the page
 * rendered all three on the server for every visit, and the header's link to the front page made
 * every other page of the site ask for it again in the background.
 *
 * So each is built ahead and served from the cache, and has a twin one segment below it
 * (`…/linked`) for the links that do ask for something. The proxy (src/proxy.ts) picks the twin;
 * no visitor's address shows it.
 */

/** What /pricing reads from its query (components/pricing/pricing-body.tsx). `subscriptions` is for a development server. */
export const PRICING_QUERY = ["template", "plan", "return", "renew", "from", "currency", "subscriptions"] as const;

const ASKS: Record<LinkedPage, (query: URLSearchParams) => boolean> = {
  "/": (query) => homeHeroFor(query.get("ref") ?? undefined) !== "gift",
  "/dates": (query) => hasSharePreview(readSharePreview(query)),
  "/pricing": (query) => PRICING_QUERY.some((key) => query.has(key)),
};

/** The twin's segment when this address (its path without the language) asks for one, else "". */
export function linkedSegment(path: string, query: URLSearchParams): string {
  return path in ASKS && ASKS[path as LinkedPage](query) ? LINKED : "";
}
