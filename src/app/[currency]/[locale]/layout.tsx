import type { Metadata, Viewport } from "next";
import { Caveat, Caveat_Brush, DM_Serif_Display, Fraunces, Homemade_Apple, JetBrains_Mono, Newsreader, Schibsted_Grotesk, Special_Elite } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import { CLIENT_NAMESPACES } from "@/i18n/client-namespaces";
import { pickMessages } from "@/i18n/messages-subset";
import { SITE } from "@/config/site";
import { ogImageUrl } from "@/lib/seo";
import { env, isConfigured } from "@/lib/env";
import { CONSENT_ANSWERED_SCRIPT } from "@/lib/analytics/consent";
import { CHARGED_CURRENCIES } from "@/lib/pricing/products";
import { Providers } from "@/components/shared/providers";
import { RefCapture } from "@/components/shared/ref-capture";
import { SiteAnalytics } from "@/components/shared/analytics";
import "../../globals.css";

// `subsets` is only what gets preloaded. Every subset is still declared, so a name like Mārtiņš
// or Łucja fetches latin-ext the moment it appears; English and Spanish never need it, and
// preloading it cost every first visit five font files (~250 KB) that no page drew.
//
// Preloaded: only the body face (47 KB). Every preload is fetched at high priority alongside the
// render-blocking CSS, so on slow 4G the six the site used to preload (482 KB) held first paint
// back by a second; the rest load, with `swap`, once text asks for them. Newsreader was preloaded
// too until 24 Nov 2026: with its optical-size axis its two faces are 275 KB, and on a slow phone
// they took the line for the first 4 s, ahead of the stylesheet, the scripts and the page's main
// picture, while the words they are for are painted at once in the matched fallback anyway.
const sans = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  style: ["normal"],
});

// The body face's italic, on its own so it isn't preloaded: no first screen sets sans text in
// italic. Same family name, so the browser pairs it with the upright face above for any italic
// that does turn up; no fallback of its own, since the upright one already declares it.
const sansItalic = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans-italic",
  display: "swap",
  style: ["italic"],
  preload: false,
  adjustFontFallback: false,
});

const display = Newsreader({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  style: ["normal", "italic"],
  axes: ["opsz"],
  preload: false,
});

// Small labels (a card's number and price) and a few form fields: never a headline, and when it
// swaps in, a one-line label changes nothing around it.
//
// Until it arrives, a monospace face of the phone's own: every one of them gives each letter the
// width JetBrains Mono does (0.6 of the size), so a label takes the same room before and after.
// The default stand-in was Arial stretched to the font's average lowercase width, a third wider
// again in the capitals the labels are set in: "BUSCADOR DE REGALOS" pushed the finder's link
// under it on a phone and the whole tool jumped back up when the font came (layout shift 0.22).
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500"],
  preload: false,
  adjustFontFallback: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "Roboto Mono", "Droid Sans Mono", "Liberation Mono", "Courier New", "monospace"],
});

// The gift templates keep Fraunces (their type was tuned to it); the site itself uses Newsreader.
// Not preloaded: `--font-gift-display` is only ever read under `.gift-root`, so a marketing page
// was paying for a font it never draws — and LCP measured 4.4s on an audience that is 92% phones.
const fraunces = Fraunces({
  subsets: ["latin", "latin-ext"],
  variable: "--font-gift-display",
  display: "swap",
  axes: ["opsz", "SOFT", "WONK"],
  preload: false,
});

// Covers only, and `display: block` means it hides text while it loads — the last thing that
// should be competing with the homepage's first paint. It loads when a cover actually renders.
const coverScript = Caveat_Brush({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--font-cover",
  display: "block",
  preload: false,
});

// Handwriting on a card or two in the heroes' art; the words beside them come first.
const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-hand",
  display: "swap",
  preload: false,
});

// Lettering for scrapbook-style gifts: typewriter notes, poster headlines and a loopy script.
// Not preloaded, so marketing pages never download them; a gift fetches them when it uses them.
const typewriter = Special_Elite({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-type",
  display: "swap",
  preload: false,
});

const poster = DM_Serif_Display({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin", "latin-ext"],
  variable: "--font-poster",
  display: "swap",
  preload: false,
});

const script = Homemade_Apple({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-script",
  display: "swap",
  preload: false,
});

/**
 * One copy of every page per currency Stripe charges in, and per language. The proxy serves a visitor
 * the copy for their country (src/proxy.ts), so a page built once, statically, still shows dollars in
 * New York and euros in Riga, and a cached page can never hand one country another's prices. With
 * NEXT_PUBLIC_PRICE_CURRENCIES unset that is euros alone: the same pages as before there was a segment.
 */
export function generateStaticParams() {
  return CHARGED_CURRENCIES.flatMap((currency) => routing.locales.map((locale) => ({ currency, locale })));
}

/** Anything with a dot in it skips the proxy (src/proxy.ts): /.well-known/assetlinks.json comes here as a currency and a language. */
const isOurs = (currency: string, locale: string): locale is Locale => hasLocale(routing.locales, locale) && (CHARGED_CURRENCIES as string[]).includes(currency);

export async function generateMetadata({
  params,
}: Omit<LayoutProps<"/[currency]/[locale]">, "children">): Promise<Metadata> {
  const { currency, locale } = await params;
  // Asked before any page's own title and description, which can't be written in a language that isn't one.
  if (!isOurs(currency, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(SITE.url),
    title: { default: t("defaultTitle"), template: t("titleTemplate") },
    description: t("description"),
    openGraph: {
      type: "website",
      siteName: SITE.name,
      title: t("defaultTitle"),
      description: t("description"),
      locale: locale === "es" ? "es_ES" : "en_US",
      images: [{ url: ogImageUrl(locale), width: 1200, height: 630, alt: t("defaultTitle") }],
    },
    twitter: { card: "summary_large_image", site: SITE.twitterHandle, images: [ogImageUrl(locale)] },
    // No default robots tag: indexable is what a crawler assumes, and a 404 carried this "index, follow" beside
    // the "noindex" Next gives it (reports/seoaudit-audit.md, m4). A page that must stay out says noindex itself.
    // Absent until a token is set, which is correct: ownership proved by DNS needs no tag.
    verification: {
      ...(env.googleSiteVerification ? { google: env.googleSiteVerification } : {}),
      other: {
        // Pinterest's claim of tryethos.io for @tryethosgifts; the code is public by design.
        "p:domain_verify": "365627a4783c20f4c4ea4821ce074e28",
        // Trustpilot's claim of tryethos.io for the Ethos business profile (4 Dec 2026); public by design too.
        "trustpilot-one-time-domain-verification-id": "31eb6144-936b-4f17-91b0-681521793593",
        ...(env.bingSiteVerification ? { "msvalidate.01": env.bingSiteVerification } : {}),
      },
    },
    icons: { apple: "/icons/apple-touch-icon.png" },
    appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: SITE.name },
  };
}

export const viewport: Viewport = {
  themeColor: "#F6F1E8",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children, params }: LayoutProps<"/[currency]/[locale]">) {
  const { currency, locale } = await params;
  if (!isOurs(currency, locale)) notFound();
  setRequestLocale(locale);
  // Only the few namespaces every page's client components read; each route group and page adds
  // its own below (src/i18n/client-namespaces.ts). Left to default, this sent the whole catalogue.
  const messages = pickMessages(await getMessages(), CLIENT_NAMESPACES.layout);

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${sans.variable} ${sansItalic.variable} ${fraunces.variable} ${display.variable} ${mono.variable} ${caveat.variable} ${coverScript.variable} ${typewriter.variable} ${poster.variable} ${script.variable} h-full`}
    >
      {/* Its attributes, like <html>'s, are set by the page's own inline scripts before React arrives (DocumentMark): a themed page's mark. */}
      <body suppressHydrationWarning className="flex min-h-full flex-col">
        {/* First, so a visitor who has answered the cookie question never sees the strip drawn (cookie-consent.tsx). */}
        {isConfigured.cookieConsent ? <script dangerouslySetInnerHTML={{ __html: CONSENT_ANSWERED_SCRIPT }} /> : null}
        <RefCapture />
        <NextIntlClientProvider messages={messages}>
          <Providers>{children}</Providers>
          {/* Inside the provider: the consent banner is translated and reads the locale-less path. */}
          <SiteAnalytics />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
