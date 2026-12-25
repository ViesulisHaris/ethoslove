import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { ClientMessages } from "@/i18n/client-messages";
import { homeHeroFor } from "@/lib/attribution/landing";
import { PRODUCTS, chargedCurrency, formatAmount } from "@/lib/pricing/products";
import { faqNode, ogImageUrl, organizationNode, pageMetadata, websiteNode } from "@/lib/seo";
import { forCards, listManifests } from "@/templates/manifests";
import { JsonLd } from "@/components/shared/json-ld";
import { DirectoryLine } from "@/components/marketing/home/directory-line";
import { TemplateStrip } from "@/components/marketing/home/template-strip";
import { TornEdge } from "@/components/marketing/home/cutouts";
import { GamesBand, LongDistanceBand, PlatformClosing } from "@/components/marketing/platform/bands";
import { Doors } from "@/components/marketing/platform/doors";
import { HomeQuestions, homeQuestions } from "@/components/marketing/platform/home-questions";
import { IdeasTeaser } from "@/components/marketing/platform/ideas-teaser";
import { PlatformHero } from "@/components/marketing/platform/platform-hero";

/** One gift, in the currency this visitor is charged in: the description and the questions both state it. */
function giftPrice(currency: string, locale: string): string {
  const charged = chargedCurrency(currency);
  return formatAmount(PRODUCTS.single.amounts[charged], charged, locale);
}

export async function generateMetadata({ params }: Omit<PageProps<"/[currency]/[locale]">, "searchParams">): Promise<Metadata> {
  const { currency, locale } = await params;
  // A file the site doesn't have skips the proxy and comes here: /.well-known/assetlinks.json, as a currency and a
  // language. The layout answers 404, but Next runs a page beside its layout, and this one writes its price at once.
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "platform.meta" });
  return pageMetadata({ locale, path: "/", title: t("title"), description: t("description", { price: giftPrice(currency, locale) }), image: ogImageUrl(locale, undefined, "gift"), absoluteTitle: true });
}

/**
 * The front door: gifts that open like a story first, with the gallery straight after the hero,
 * then dates on a map, a corner for long distance and a table of games. The gifts' own longer front
 * page is at /gifts unchanged.
 *
 * Only a link made for Dates opens on the date ideas instead (see homeHeroFor). Reading `ref` here
 * makes the page render per request, which is the price of choosing the hero in the HTML rather
 * than swapping it after load.
 */
export default async function HomePage({ params, searchParams }: PageProps<"/[currency]/[locale]">) {
  const { currency, locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const questions = await homeQuestions(giftPrice(currency, locale), locale === "es" ? "es" : "en");
  const hero = homeHeroFor((await searchParams).ref);
  const strip = <TemplateStrip manifests={forCards(listManifests())} />;
  return (
    <ClientMessages scope="(marketing)/page" locale={locale}>
      <JsonLd nodes={[organizationNode(), websiteNode(), faqNode(questions)]} />
      <PlatformHero variant={hero} />
      <TornEdge from="var(--brand-paper)" to="var(--brand-paper)" />
      {hero === "gift" ? strip : null}
      <Doors />
      <IdeasTeaser />
      {hero === "dates" ? strip : null}
      {/* The tear starts in the colour of whatever sits above it: the blush of the ideas when the gallery moved up. */}
      <TornEdge from={hero === "gift" ? "var(--brand-blush-paper)" : "var(--brand-paper)"} to="var(--brand-forest)" fibre="#4d2139" />
      <LongDistanceBand />
      <TornEdge from="var(--brand-forest)" to="var(--brand-paper)" fibre="#4d2139" />
      <GamesBand />
      <HomeQuestions items={questions} />
      <TornEdge from="var(--brand-paper)" to="var(--brand-forest)" fibre="#4d2139" />
      <PlatformClosing />
      <DirectoryLine />
    </ClientMessages>
  );
}
