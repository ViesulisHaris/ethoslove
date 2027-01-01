import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Mail } from "lucide-react";
import type { GiftLocale } from "@/lib/gift/schema";
import { localeAlternates } from "@/lib/seo";
import { Link } from "@/i18n/navigation";
import { BRAND } from "@/config/brand";
import { COPYRIGHT_DOCS, COPYRIGHT_UPDATED } from "@/content/legal";
import { LegalDocument } from "@/components/marketing/legal-document";

export async function generateMetadata({ params }: Omit<PageProps<"/[currency]/[locale]/legal/copyright">, "searchParams">): Promise<Metadata> {
  const { locale } = await params;
  const doc = COPYRIGHT_DOCS[locale as GiftLocale];
  return { title: doc.title, description: doc.intro, alternates: localeAlternates(locale, "/legal/copyright") };
}

/**
 * Copyright notices and counter-notices. The button is an email with the notice's six parts already in
 * it, so a complete one is easy to send; it lands in the support inbox (docs/COPYRIGHT.md says what to do then).
 */
export default async function CopyrightPage({ params }: PageProps<"/[currency]/[locale]/legal/copyright">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("legal");
  const doc = COPYRIGHT_DOCS[locale as GiftLocale];
  const mailto = `mailto:${BRAND.supportEmail}?subject=${encodeURIComponent(doc.action.subject)}&body=${encodeURIComponent(doc.action.body)}`;
  return (
    <LegalDocument doc={doc} updatedLabel={t("lastUpdated", { date: COPYRIGHT_UPDATED })} locale={locale === "es" ? "es" : "en"}>
      <a href={mailto} className="btn-rose mt-8 inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-base font-semibold transition-transform hover:-translate-y-0.5">
        <Mail aria-hidden="true" className="size-4" />
        {doc.action.label}
      </a>
      <p className="mt-3 text-sm text-muted-foreground">
        {BRAND.supportEmail} ·{" "}
        <Link href="/legal/terms#s13" className="underline underline-offset-2 hover:text-ink">
          {t("terms")}
        </Link>
      </p>
    </LegalDocument>
  );
}
