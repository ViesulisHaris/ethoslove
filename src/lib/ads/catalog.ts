import { BRAND } from "@/config/brand";
import { PRODUCTS } from "@/lib/pricing/products";
import { listManifests } from "@/templates/manifests";

/**
 * The product catalog the ad platforms read, so an ad can show someone the very template they opened
 * (Meta's Advantage+ catalog ads; TikTok's catalog ads the same way). One row per premium template:
 * the free ones aren't for sale on their own.
 *
 * A row's id is the template's slug, which is exactly what the pixels send as content_ids /
 * content_id (lib/analytics/ads.ts): that is how a view, a checkout or a sale is matched to its row.
 * Everything here is what the template's public page already says; nothing about a gift or a buyer.
 *
 * The price is one template, in euros, VAT included, as the pricing page shows it. Links and pictures
 * always point at the live site, whichever deployment builds the feed.
 */

export type CatalogFormat = "meta" | "tiktok";

export type CatalogRow = {
  id: string;
  title: string;
  description: string;
  availability: "in stock";
  condition: "new";
  price: string;
  link: string;
  image_link: string;
  brand: string;
};

const ORIGIN = `https://${BRAND.domain}`;
const COLUMNS = ["id", "title", "description", "availability", "condition", "price", "link", "image_link", "brand"] as const;

export function catalogRows(): CatalogRow[] {
  const price = `${(PRODUCTS.single.amounts.eur / 100).toFixed(2)} EUR`;
  return listManifests({ tier: "premium" }).map((m) => ({
    id: m.slug,
    // "Halfway: Blow a paper plane from your door to theirs", within Meta's 150 characters.
    title: `${m.name.en}: ${m.tagline.en.replace(/\.$/, "")}`.slice(0, 150),
    description: m.description.en,
    availability: "in stock",
    condition: "new",
    price,
    link: `${ORIGIN}/create/${m.slug}`,
    image_link: `${ORIGIN}${m.thumbnail.poster}`,
    brand: BRAND.name,
  }));
}

/** A CSV field, quoted when it has to be (RFC 4180). */
const field = (value: string) => (/[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

/** The feed as CSV. TikTok names the id column `sku_id`; every other column is the same as Meta's. */
export function catalogCsv(format: CatalogFormat): string {
  const header = COLUMNS.map((c) => (c === "id" && format === "tiktok" ? "sku_id" : c));
  const lines = [header, ...catalogRows().map((row) => COLUMNS.map((c) => row[c]))];
  return `${lines.map((line) => line.map(field).join(",")).join("\r\n")}\r\n`;
}

/** The feed changes only with a deploy; the platforms fetch it on a schedule. */
const FEED_CACHE = "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400";

export function catalogResponse(format: CatalogFormat): Response {
  return new Response(catalogCsv(format), {
    headers: { "content-type": "text/csv; charset=utf-8", "cache-control": FEED_CACHE },
  });
}

/**
 * ChatGPT shopping: the same premium templates in OpenAI's product feed format
 * (developers.openai.com/commerce/product-feeds/spec, read 10 Nov 2026). ChatGPT shopping is for
 * people in the US, so the price is the US one, in dollars, as the pricing page shows it there. A row
 * links to the template's public page, which ChatGPT can read (robots.txt keeps crawlers out of
 * /create). OpenAI takes the file from merchants it has approved (chatgpt.com/merchants); until
 * then /api/catalog/chatgpt.jsonl is where it can be read and checked.
 */
export type ChatGptFeedRow = {
  item_id: string;
  title: string;
  description: string;
  url: string;
  brand: string;
  seller_name: string;
  seller_url: string;
  image_url: string;
  availability: "in_stock";
  condition: "new";
  price: string;
  shipping_price: string;
  is_digital: true;
  seller_tos: string;
  seller_privacy_policy: string;
};

/** What every template is, in plain words, after its own description: every premium one takes photos. */
const HOW_IT_ARRIVES =
  "A digital gift: you make it online with your own photos and words, and they open it as a link on their phone. No app, nothing shipped.";

export function chatgptFeedRows(): ChatGptFeedRow[] {
  const dollars = (cents: number) => `${(cents / 100).toFixed(2)} USD`;
  return listManifests({ tier: "premium" }).map((m) => ({
    item_id: m.slug,
    title: `${m.name.en}: ${m.tagline.en.replace(/\.$/, "")}`.slice(0, 150),
    description: `${m.description.en} ${HOW_IT_ARRIVES}`,
    url: `${ORIGIN}/templates/${m.slug}`,
    brand: BRAND.name,
    seller_name: BRAND.name,
    seller_url: ORIGIN,
    image_url: `${ORIGIN}${m.thumbnail.poster}`,
    availability: "in_stock",
    condition: "new",
    price: dollars(PRODUCTS.single.amounts.usd),
    shipping_price: dollars(0),
    is_digital: true,
    seller_tos: `${ORIGIN}/legal/terms`,
    seller_privacy_policy: `${ORIGIN}/legal/privacy`,
  }));
}

/** The feed as JSON Lines, one whole record per line, which the spec accepts. */
export function chatgptFeedJsonl(): string {
  return `${chatgptFeedRows().map((row) => JSON.stringify(row)).join("\n")}\n`;
}

export function chatgptFeedResponse(): Response {
  return new Response(chatgptFeedJsonl(), {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": FEED_CACHE },
  });
}

/**
 * Google Merchant Center (the Ethos account, made 2 Dec 2026 under its own Google login, since one
 * login holds one Merchant Center account and the usual one holds HALDEN's): the same rows as
 * ChatGPT's feed, as the tab-separated file Merchant Center fetches each day. US only, in dollars,
 * each linked to the template's public page, whose structured data gives the same price, no
 * shipping and no returns (lib/seo.ts). A file Merchant Center was only handed once goes stale: it
 * drops products not refreshed in 30 days, so the account reads this address instead.
 */
export const GOOGLE_FEED_COLUMNS = ["id", "title", "description", "link", "image_link", "availability", "price", "brand", "condition", "identifier_exists", "shipping", "product_type"] as const;

export type GoogleFeedRow = Record<(typeof GOOGLE_FEED_COLUMNS)[number], string>;

/** A tab or a line break inside a value would start a new column or row. */
const cell = (value: string) => value.replace(/[\t\r\n]+/g, " ").trim();

/**
 * What a Shopping click carries, so checkout_sources records a sale from it apart from an ordinary
 * Google search (lib/attribution/source.ts keeps utm tags; "shopping" is not a paid medium, so the
 * channel stays "search"). A paid Shopping click would add Google's gclid and be counted as an ad.
 */
export const GOOGLE_SHOPPING_TAGS = "utm_source=google&utm_medium=shopping&utm_campaign=free-listings";

export function googleFeedRows(): GoogleFeedRow[] {
  return chatgptFeedRows().map((row) => ({
    id: row.item_id,
    title: row.title,
    description: row.description,
    link: `${row.url}?${GOOGLE_SHOPPING_TAGS}`,
    image_link: row.image_url,
    availability: "in_stock",
    price: row.price,
    brand: row.brand,
    condition: "new",
    // Made to order, so there is no GTIN or part number to give.
    identifier_exists: "no",
    shipping: `US:::${row.shipping_price}`,
    product_type: "Digital gifts",
  }));
}

export function googleFeedTsv(): string {
  const lines = [GOOGLE_FEED_COLUMNS, ...googleFeedRows().map((row) => GOOGLE_FEED_COLUMNS.map((c) => cell(row[c])))];
  return `${lines.map((line) => line.join("\t")).join("\n")}\n`;
}

export function googleFeedResponse(): Response {
  return new Response(googleFeedTsv(), {
    // Read by Merchant Center, not a page for search: robots.txt lets Google fetch it, this keeps it out of results.
    headers: { "content-type": "text/tab-separated-values; charset=utf-8", "cache-control": FEED_CACHE, "x-robots-tag": "noindex" },
  });
}
