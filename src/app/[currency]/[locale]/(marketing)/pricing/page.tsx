import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { subscriptionsEnabled } from "@/lib/pricing/products";
import { pageMetadata } from "@/lib/seo";
import { PricingBody } from "@/components/pricing/pricing-body";

/** Built ahead, and again within the hour: the footer's row of occasions follows the day. What is on sale is read when it is built, so a changed switch needs its redeploy, as docs/DEPLOY.md says. */
export const revalidate = 3600;

export async function generateMetadata({ params }: Omit<PageProps<"/[currency]/[locale]/pricing">, "searchParams">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return pageMetadata({ locale, path: "/pricing", title: t("seo.pricingTitle"), description: t(subscriptionsEnabled() ? "membership.hero.sub" : "membership.hero.subPass") });
}

/** Pricing as anyone opens it. A link that names a gift or a plan gets ./linked (src/lib/linked-pages.ts). */
export default async function PricingPage({ params }: Omit<PageProps<"/[currency]/[locale]/pricing">, "searchParams">) {
  const { currency, locale } = await params;
  setRequestLocale(locale);
  return <PricingBody shown={currency} locale={locale} query={{}} />;
}
