import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { SeasonRow } from "@/content/finder";
import type { GiftLocale } from "@/lib/gift/schema";
import { cn } from "@/lib/utils";
import { getManifest } from "@/templates/manifests";
import { IdeasDots } from "@/components/templates/page/ideas-dots";
import { GiftPosterLink } from "@/components/templates/page/sections";
import { Intro, SPREAD } from "@/components/templates/page/spread";

/**
 * "Valentine's Day gifts for your boyfriend", on that person's page of gift ideas while the day is in
 * season (seasonRow, content/finder.ts): the search is many times its usual size in the weeks before
 * it, and the page had nothing of the day on it. Christmas had the row first (22 Nov 2026).
 * Built from a gift's page (components/templates/page): a short left column with a label, a heading,
 * one line and one button, beside four gifts as tall pictures with their names. On a phone the four
 * are one row, one card to a screen, swiped sideways, with dots under it. The site's own colours: the
 * page tokens' defaults (globals.css, :root).
 */
export async function SeasonGifts({ row, locale, className }: { row: SeasonRow; locale: GiftLocale; className?: string }) {
  const t = await getTranslations({ locale, namespace: "recipients" });
  const gifts = row.slugs.flatMap((slug) => getManifest(slug) ?? []);
  if (gifts.length === 0) return null;
  const heading = row.season === "christmas" ? t(`christmas.heading.${row.recipient}`) : t(`valentines.heading.${row.recipient}`);
  const id = `${row.season}-gifts`;
  const list = `${row.season}-${row.recipient}`;
  return (
    <section className={cn("relative", className)} aria-labelledby={id}>
      <div className={cn(SPREAD, "gap-y-7")}>
        <Intro id={id} label={t(`${row.season}.label`)} heading={heading} line={t(`${row.season}.line`)}>
          <Link
            href={row.more}
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-page-ink/30 px-5 text-[0.9375rem] font-medium text-page-ink transition-[background-color,border-color,scale] duration-200 ease-(--ease-out-quint) hover:border-page-ink/50 hover:bg-page-raised active:scale-[0.98]"
          >
            {t(`${row.season}.more`)}
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </Intro>
        <div className="min-w-0">
          <ul id={list} className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pt-1 pb-2 scrollbar-none sm:mx-0 sm:grid sm:snap-none sm:grid-cols-4 sm:gap-x-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:gap-x-6">
            {gifts.map((m) => (
              <li key={m.slug} data-card className="w-full shrink-0 snap-start sm:w-auto">
                <GiftPosterLink manifest={m} locale={locale} sizes="(min-width: 1280px) 190px, (min-width: 640px) 22vw, 90vw" />
              </li>
            ))}
          </ul>
          <IdeasDots target={list} count={gifts.length} className="mt-3 sm:hidden" />
        </div>
      </div>
    </section>
  );
}
