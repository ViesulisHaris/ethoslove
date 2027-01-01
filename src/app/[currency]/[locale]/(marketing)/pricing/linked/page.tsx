import { setRequestLocale } from "next-intl/server";
import { PricingBody } from "@/components/pricing/pricing-body";

export { generateMetadata } from "../page";

/** Pricing for a link that asks for something (?template=, ?plan=, ?from=…), rendered per request (src/lib/linked-pages.ts). */
export default async function LinkedPricingPage({ params, searchParams }: PageProps<"/[currency]/[locale]/pricing/linked">) {
  const { currency, locale } = await params;
  setRequestLocale(locale);
  return <PricingBody shown={currency} locale={locale} query={await searchParams} />;
}
