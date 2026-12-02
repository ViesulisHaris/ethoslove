import { googleFeedResponse } from "@/lib/ads/catalog";

export const dynamic = "force-static";

/** The premium templates as a Google Merchant Center product file (lib/ads/catalog.ts), fetched by the Ethos account each day. */
export function GET() {
  return googleFeedResponse();
}
