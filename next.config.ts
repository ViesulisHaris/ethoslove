import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const supabaseHost = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL
      ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
      : undefined;
  } catch {
    return undefined;
  }
})();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The group cards switch as the build saw it, in server and browser code alike: the Advent Calendar
  // is in the gallery's lists only when it is on (src/templates/held.ts), and those lists are read in
  // the browser too. A plain "true" or "", nothing secret. flag.ts still reads the server's own value.
  env: { GROUP_GIFTS_ENABLED: process.env.GROUP_GIFTS_ENABLED === "true" ? "true" : "" },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75, 90],
    // How long an optimized picture is kept before it is made again: a month, not the week its file's
    // own Cache-Control gives it below (the longer of the two counts).
    // Only the site's own pictures go through here, and Vercel files those under their content, so a
    // redrawn poster is a new picture at the next deploy whatever this says.
    minimumCacheTTL: 2678400,
    remotePatterns: [
      ...(supabaseHost
        ? [{ protocol: "https" as const, hostname: supabaseHost, pathname: "/storage/v1/**" }]
        : []),
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/**" },
    ],
  },
  // Three.js and GSAP ship ESM that Turbopack handles fine; keep sharp server-only.
  serverExternalPackages: ["sharp"],
  // Link-preview fetchers get a page's metadata in its <head> rather than streamed after it: a shared
  // plan's or place's preview tags read the query, so those pages render per request, and a fetcher
  // that stops at </head> saw no photograph. Next's own list (next/dist/shared/lib/router/utils/
  // html-bots.js, which this replaces, so it is copied whole) plus the chat and social apps it lacks,
  // and Google's own search crawlers: Next leaves Googlebot out because it runs JavaScript, so /dates'
  // title, canonical and hreflang reached it in the body (reports/seoaudit-audit.md, M2). `Googlebot`
  // also takes Googlebot-Image, -Video and -News; `GoogleOther` its -Image and -Video. AdsBot-Google,
  // Storebot-Google, Mediapartners-Google and Google-InspectionTool are already in the first two.
  htmlLimitedBots:
    /Googlebot|GoogleOther|[\w-]+-Google|Google-[\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight|TelegramBot|Viber|Snapchat|Pinterest|Mastodon|Bluesky|Cardyb|Embedly|Iframely|Signal/i,
  // A trip's link preview is drawn from its own picture, read from disk by the card's route
  // (app/og/share.jpg): public/ is served by the CDN and is not otherwise in the function.
  outputFileTracingIncludes: {
    "/og/share.jpg": ["./public/trips/*.webp"],
  },
  // Search Console showed `www.tryethos.io/&` with 700 impressions and 19 clicks in four days — a
  // mangled link somewhere out there (an `&amp;` left behind), and every click landed on a 404.
  redirects: async () => [
    { source: "/&", destination: "/", permanent: true },
    { source: "/es/&", destination: "/es", permanent: true },
    // People, and the assistants they ask, try /contact (404 until 20 Nov 2026): the About page says how to reach us.
    { source: "/contact", destination: "/about#contact", permanent: false },
    { source: "/es/contact", destination: "/es/about#contact", permanent: false },
    // An occasion has its own page; the old query form of the gallery (/templates?occasion=christmas)
    // goes there rather than serving the same list under two addresses that compete in search. Here,
    // not in the page, so the gallery can be built ahead and fetched before "Gifts" is pressed. The
    // names are src/config/occasions.ts's OCCASIONS (tests/unit/occasion-redirect.test.ts holds them to it).
    ...["", "/es"].map((prefix) => ({
      source: `${prefix}/templates`,
      has: [{ type: "query" as const, key: "occasion", value: `(?<occasion>${OCCASION_SLUGS.join("|")})` }],
      destination: `${prefix}/occasions/:occasion`,
      permanent: false,
    })),
    // A game's page moved to the words people search for it (src/lib/games/catalogue.ts, GAME_MOVES).
    // Every address it had before still opens it, for good: a room's link, a pack's way back from the
    // checkout, a bookmark. Here, not in the proxy or the page: this runs before the currency segment
    // is added, keeps the query string by itself, and leaves the game pages built ahead. An explicit
    // /en keeps its /en, so the proxy still sets the English cookie as it strips it: without that, a
    // browser that had chosen Spanish before would be sent on to the Spanish page.
    ...["", "/es", "/en"].flatMap((prefix) =>
      GAME_MOVES.map(([from, to]) => ({
        source: `${prefix}/games/${from}`,
        destination: `${prefix}/games/${to}`,
        permanent: true,
      })),
    ),
  ],
  headers: async () => [
    // Universal links for the iPhone app (public/.well-known/apple-app-site-association): a shared plan,
    // a For Two invite, a trip and a template's page open in the app. Gift links (/g/…) are deliberately
    // not claimed: whoever receives one always gets the full-screen web gift. Its "webcredentials" lets
    // iCloud Keychain save and offer tryethos.io passwords in the app, which claims webcredentials:tryethos.io.
    // Apple fetches the file over HTTPS with no redirects and wants JSON; it has no extension, so the type
    // is said here.
    {
      source: "/.well-known/apple-app-site-association",
      headers: [
        { key: "Content-Type", value: "application/json" },
        { key: "Cache-Control", value: "public, max-age=3600" },
      ],
    },
    {
      source: "/audio/library/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    },
    // The demo's files, not the demo: `/demo/:path*` also matched the page `/demo/bloom`, so a
    // browser kept an English demo page for a year, immutable, and never saw a fix to it again.
    {
      source: "/demo/:dir(audio|photos)/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    },
    {
      source: "/icons/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    },
    // A template's poster and preview video, one level below its page: `/templates/:path*` also
    // matched `/templates/bouquet` itself, which browsers then kept for a week after a deploy.
    {
      source: "/templates/:slug/:file+",
      headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
    },
    // A blog post's images (public/blog/<post>/), for the same reason one level below the post.
    {
      source: "/blog/:slug/:file+",
      headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
    },
    // The cut-outs the covers and the collage templates are made of. They are on the first screen of
    // a gift now, a dozen at a time, and every one was being re-checked with the server on every
    // open. A day, not a year: a picture can be swapped for another under the same name.
    {
      source: "/:dir(scraps|memes)/:file",
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }],
    },
    // The rendered scenes and sprites of the holiday gifts (public/art/<template>/, made by
    // scripts/art/holiday). On a gift's first screen, so not re-checked on every open; a day, not a
    // year, since a re-rendered picture goes out under the same name.
    {
      source: "/art/:slug/:file",
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }],
    },
    // The Dates and trips illustrations (src/lib/dates/art.ts, src/lib/trips/presets.ts): the heroes,
    // the idea cards and the kind tiles, a dozen on the first screen of / and /dates, were each
    // re-checked with the server on every visit (Next serves public/ with max-age=0). A week fresh,
    // then served at once from the cache while it checks in the background. Not immutable: the
    // names carry no version, and a redrawn picture goes out under the same one.
    // Files only: `/dates/:path*` would also match the city pages /dates/<city>, and `/trips/:path*` the trips.
    {
      // Files only, by their extension: `/dates/ideas/:file` also matched the page /dates/ideas/first-date.
      source: "/dates/:dir(ideas|hero|kinds)/:file([^/]+\\.webp)",
      headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=31536000" }],
    },
    // The pictures in our emails (public/email): opened again with every read of the email.
    {
      source: "/email/:file(.+\\.(?:png|jpg))",
      headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=31536000" }],
    },
    {
      source: "/trips/:file([^/]+\\.webp)",
      headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=31536000" }],
    },
    {
      source: "/(.*)",
      headers: [
        { key: "Content-Security-Policy", value: contentSecurityPolicy() },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        {
          key: "Permissions-Policy",
          // Templates need mic (Birthday Cinema), motion (Jar, Constellations), gyroscope; the Dates
          // map asks where they are, only when they press "Near me".
          value: "camera=(), microphone=(self), geolocation=(self), accelerometer=(self), gyroscope=(self)",
        },
      ],
    },
    {
      // The success page's address carries the Stripe session id, and for 30 minutes that id signs a
      // guest buyer in. A page reached from it (the gift they go straight back to) gets only the origin
      // as its referrer, so no analytics there, Meta's pixel included, can read the id from it. After
      // the rule above on purpose: for the same header, the later rule wins.
      source: "/:locale(es)?/checkout/:path*",
      headers: [{ key: "Referrer-Policy", value: "strict-origin" }],
    },
    {
      // A gift's address is private: whoever holds it can open the gift. Under the site-wide policy a
      // page of ours opened from a gift (the "Made with Ethos" badge and the end screen's "or make one
      // for someone else" both open /made-with-ethos, a marketing page where Clarity and the Meta
      // pixel run after a yes to cookies) was handed the gift's whole address as its referrer. From a
      // gift, and from its keep page, every page gets the origin and no more, as with the checkout
      // above; the site's own attribution only ever kept the host. After the `/(.*)` rule on purpose.
      // /gift-preview is the development-only stand-in for a gift page (a 404 in production), so the
      // browser tests see the same policy a real gift has.
      source: "/:locale(es)?/:gift(g|gift-preview)/:path*",
      headers: [{ key: "Referrer-Policy", value: "strict-origin" }],
    },
    {
      // MapLibre's browser files (scripts/copy-maplibre.mjs). The folder is named after the version.
      source: "/vendor/maplibre-gl/:version/:file",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    },
    {
      // Decoder workers (scripts/heic-worker.mjs). After the rule above on purpose: for the same
      // header, the later rule wins, so these files get this policy instead of the page's. libheif
      // calls `new Function` while it starts, and a worker loaded from a URL runs under the policy
      // served with it. It can't touch the page or its DOM, and with default-src 'none' it can't
      // fetch anything either. Filenames carry the library version, so they never change in place.
      source: "/workers/:path*",
      headers: [
        { key: "Content-Security-Policy", value: "default-src 'none'; script-src 'self' 'unsafe-eval'" },
        { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
      ],
    },
  ],
};

/** Every occasion with a page of its own: src/config/occasions.ts's OCCASIONS, which next.config cannot import. */
const OCCASION_SLUGS = ["birthday", "anniversary", "valentines", "wedding", "graduation", "christmas", "halloween", "thanksgiving", "mothers-day", "fathers-day", "apology", "long-distance", "just-because"];

/** The games' old addresses and their new ones: src/lib/games/catalogue.ts's GAME_MOVES, which next.config cannot import. */
const GAME_MOVES = [["know", "how-well-do-you-know-me"], ["rather", "would-you-rather"], ["dare", "truth-or-dare"], ["deck", "couple-questions-game"], ["draw", "drawing-game"], ["roulette", "chore-wheel"]];

/**
 * One policy for the whole site. Next's own inline scripts/styles need 'unsafe-inline';
 * dev adds eval + the HMR socket. Supabase (storage, auth), Stripe (js + Checkout) and
 * Apple's song previews/artwork are the third parties, plus Microsoft Clarity and the Meta and
 * TikTok pixels once each has an id. Vercel Analytics and Speed Insights load from /_vercel on this origin; only their
 * dev debug scripts come from va.vercel-scripts.com. The Dates map draws OpenFreeMap's tiles,
 * lettering and icons; the map library itself is served from this origin (/vendor). Photographs of
 * places are Wikimedia's, loaded from its two image hosts.
 */
function contentSecurityPolicy(): string {
  const dev = process.env.NODE_ENV !== "production";
  // Only widened when Clarity is actually configured, so a build without it keeps the tighter
  // policy. The wildcard is needed on script-src, not just www: the tag at www.clarity.ms is a
  // loader that pulls the library from scripts.clarity.ms, and a version number in that path
  // means pinning the host is the most that can be pinned. It reports to a regional
  // *.clarity.ms host as well.
  const clarity = Boolean(process.env.NEXT_PUBLIC_CLARITY_ID);
  const clarityScript = clarity ? " https://*.clarity.ms" : "";
  const clarityConnect = clarity ? " https://*.clarity.ms https://c.bing.com" : "";
  // The Meta pixel: its script and config come from connect.facebook.net, and it reports to
  // www.facebook.com as an image or a request, whichever the browser allows.
  const meta = Boolean(process.env.NEXT_PUBLIC_META_PIXEL_ID);
  const metaScript = meta ? " https://connect.facebook.net" : "";
  const metaPing = meta ? " https://www.facebook.com" : "";
  // The TikTok pixel: its loader, main script and config from analytics.tiktok.com, which it reports
  // to by beacon or image; it also looks up the visitor's IPv6 address at a host of its own.
  const tiktok = Boolean(process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID);
  const tiktokScript = tiktok ? " https://analytics.tiktok.com" : "";
  const tiktokImg = tiktok ? " https://analytics.tiktok.com" : "";
  const tiktokConnect = tiktok ? " https://analytics.tiktok.com https://analytics-ipv6.tiktokw.us" : "";
  // The Google Ads tag: its script from www.googletagmanager.com, and the ad click and a sale reported
  // to Google's ad hosts as a request, an image or a frame, whichever the browser allows (Google's own
  // list for "Google Ads conversions" in its Tag Platform guide to Content Security Policy, plus
  // ad.doubleclick.net, which a headless run showed it also calls). It repeats the sale to the
  // visitor's own country's Google (www.google.lv and so on) too: a policy can't name every one of
  // those, the report to www.google.com and googleadservices.com is the one that counts, and the
  // refused copy shows only as a console line. Only with both the tag id and the purchase label set,
  // like the tag itself (lib/analytics/ads.ts).
  const google = Boolean(process.env.NEXT_PUBLIC_GOOGLE_ADS_ID && process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL);
  const googleScript = google ? " https://www.googletagmanager.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com" : "";
  const googlePing = google ? " https://www.googletagmanager.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://ad.doubleclick.net https://www.google.com https://google.com https://pagead2.googlesyndication.com" : "";
  const googleFrame = google ? " https://www.googletagmanager.com https://td.doubleclick.net" : "";
  const directives = [
    "default-src 'self'",
    // Stripe.js, for the pay sheet's one-tap Apple Pay / Google Pay buttons: Stripe's own list
    // (docs.stripe.com/security/guide, "Stripe.js"), which starts frames on js.stripe.com subdomains.
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval' https://va.vercel-scripts.com" : ""} https://js.stripe.com https://*.js.stripe.com${clarityScript}${metaScript}${tiktokScript}${googleScript}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: https://*.supabase.co https://*.stripe.com https://*.mzstatic.com https://i.ytimg.com https://i.scdn.co https://*.spotifycdn.com https://tiles.openfreemap.org https://upload.wikimedia.org https://thumb.wikimedia.org${metaPing}${tiktokImg}${googlePing}`,
    "media-src 'self' data: blob: https://*.supabase.co https://*.itunes.apple.com https://*.apple.com https://*.mzstatic.com",
    "font-src 'self' data:",
    `connect-src 'self' data: blob: https://*.supabase.co wss://*.supabase.co https://api.stripe.com https://itunes.apple.com https://*.itunes.apple.com https://*.mzstatic.com https://tiles.openfreemap.org${clarityConnect}${metaPing}${tiktokConnect}${googlePing}${dev ? " ws: http://localhost:*" : ""}`,
    "worker-src 'self' blob:",
    `frame-src https://js.stripe.com https://*.js.stripe.com https://hooks.stripe.com https://checkout.stripe.com${googleFrame}`,
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self' https://checkout.stripe.com",
    "object-src 'none'",
    ...(dev ? [] : ["upgrade-insecure-requests"]),
  ];
  return directives.join("; ");
}

export default withNextIntl(nextConfig);
