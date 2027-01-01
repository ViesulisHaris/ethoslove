import type { HomeHero } from "@/lib/attribution/landing";
import { PRODUCTS, chargedCurrency, formatAmount } from "@/lib/pricing/products";
import { faqNode, organizationNode, websiteNode } from "@/lib/seo";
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
export function giftPrice(currency: string, locale: string): string {
  const charged = chargedCurrency(currency);
  return formatAmount(PRODUCTS.single.amounts[charged], charged, locale);
}

/**
 * The front door: gifts that open like a story first, with the gallery straight after the hero,
 * then dates on a map, a corner for long distance and a table of games. The gifts' own longer front
 * page is at /gifts unchanged.
 *
 * Only a link made for Dates opens on the date ideas instead (see homeHeroFor): each of the two is a
 * page built ahead, and the proxy picks between them (src/lib/linked-pages.ts).
 */
export async function HomeBody({ currency, locale, hero }: { currency: string; locale: string; hero: HomeHero }) {
  const questions = await homeQuestions(giftPrice(currency, locale), locale === "es" ? "es" : "en");
  const strip = <TemplateStrip manifests={forCards(listManifests())} />;
  return (
    <>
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
    </>
  );
}
