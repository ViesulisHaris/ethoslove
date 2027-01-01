import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { ClientMessages } from "@/i18n/client-messages";
import { HomeBody } from "@/components/marketing/platform/home-body";

export { generateMetadata } from "../page";

export const revalidate = 3600;

/** The front page for a link made for Dates (?ref=dates, ?ref=dates-<campaign>): it opens on the date ideas. Built ahead like the other (src/lib/linked-pages.ts). */
export default async function HomeForDates({ params }: Omit<PageProps<"/[currency]/[locale]/linked">, "searchParams">) {
  const { currency, locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <ClientMessages scope="(marketing)/linked/page" locale={locale}>
      <HomeBody currency={currency} locale={locale} hero="dates" />
    </ClientMessages>
  );
}
