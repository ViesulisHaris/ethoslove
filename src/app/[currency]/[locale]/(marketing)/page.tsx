import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { ClientMessages } from "@/i18n/client-messages";
import { ogImageUrl, pageMetadata } from "@/lib/seo";
import { HomeBody, giftPrice } from "@/components/marketing/platform/home-body";

/** Built ahead, and again within the hour: the footer's row of occasions follows the day, as on /gifts and /templates. */
export const revalidate = 3600;

export async function generateMetadata({ params }: Omit<PageProps<"/[currency]/[locale]">, "searchParams">): Promise<Metadata> {
  const { currency, locale } = await params;
  // A file the site doesn't have skips the proxy and comes here: /.well-known/assetlinks.json, as a currency and a
  // language. The layout answers 404, but Next runs a page beside its layout, and this one writes its price at once.
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "platform.meta" });
  return pageMetadata({ locale, path: "/", title: t("title"), description: t("description", { price: giftPrice(currency, locale) }), image: ogImageUrl(locale, undefined, "gift"), absoluteTitle: true });
}

/**
 * The front door: gifts that open like a story first (components/marketing/platform/home-body.tsx).
 *
 * It never reads its query, so it is served from the cache. A link made for Dates opens on the date
 * ideas instead: the proxy sends it to ./linked (src/lib/linked-pages.ts), so the right hero is still
 * in the first HTML.
 */
export default async function HomePage({ params }: Omit<PageProps<"/[currency]/[locale]">, "searchParams">) {
  const { currency, locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <ClientMessages scope="(marketing)/page" locale={locale}>
      <HomeBody currency={currency} locale={locale} hero="gift" />
    </ClientMessages>
  );
}
