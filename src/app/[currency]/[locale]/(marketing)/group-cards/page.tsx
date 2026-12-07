import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SITE } from "@/config/site";
import { GROUP_CARDS_PATH, groupCardTemplates } from "@/content/group-cards";
import type { Locale } from "@/i18n/routing";
import { breadcrumbNode, localizedUrl, pageMetadata, templateListNode } from "@/lib/seo";
import { forCards } from "@/templates/manifests";
import { JsonLd } from "@/components/shared/json-ld";
import { GalleryHead } from "@/components/templates/gallery-head";
import { TemplateGallery } from "@/components/templates/template-gallery";
import { groupShelfWords } from "@/components/templates/group-shelf-words";

export async function generateMetadata({ params }: Omit<PageProps<"/[currency]/[locale]/group-cards">, "searchParams">): Promise<Metadata> {
  const { locale } = await params;
  if (groupCardTemplates().length === 0) return {};
  const t = await getTranslations({ locale, namespace: "templates.group" });
  return pageMetadata({ locale, path: GROUP_CARDS_PATH, title: t("metaTitle"), description: t("metaDescription") });
}

/** The row of occasions leads with what is in season, by the day the page is rendered with, as on /templates: rendered again every hour. */
export const revalidate = 3600;

/**
 * The group cards' own page: what the "Group cards" tile in the row of occasions opens (the owner,
 * 7 Dec 2026: a group card is one of those categories). It is the gallery with the same head and the
 * same row as /templates and every occasion's page, narrowed to the gifts a group signs. While group
 * cards are held back (templates/held.ts) there is no such page.
 *
 * Its words are `templates.group.*`, read here on the server: a group card's words are not among
 * those the browser is sent (i18n/client-namespaces.ts).
 */
export default async function GroupCardsPage({ params }: PageProps<"/[currency]/[locale]/group-cards">) {
  const { locale } = await params;
  const templates = groupCardTemplates();
  if (templates.length === 0) notFound();
  setRequestLocale(locale);
  const t = await getTranslations();
  const title = t("templates.group.pageTitle");
  return (
    <>
      <JsonLd
        nodes={[
          templateListNode(templates, locale as Locale, title),
          breadcrumbNode([
            { name: SITE.name, url: localizedUrl(locale) },
            { name: t("templates.title"), url: localizedUrl(locale, "/templates") },
            { name: t("templates.group.shelfTitle"), url: localizedUrl(locale, GROUP_CARDS_PATH) },
          ]),
        ]}
      />
      <GalleryHead eyebrow={t("templates.group.shelfEyebrow")} title={title} line={t("templates.group.pageLine")}>
        <TemplateGallery manifests={forCards(templates)} today={new Date().toISOString().slice(0, 10)} groupWords={groupShelfWords(t)} group />
      </GalleryHead>
    </>
  );
}
