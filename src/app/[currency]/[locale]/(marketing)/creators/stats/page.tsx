import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BRAND } from "@/config/brand";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { linkSecret, verifyToken } from "@/lib/lifecycle/links";
import { creatorStats, type CreatorSale } from "@/lib/commerce/creator-stats";
import { CREATOR_PAYOUT_MIN_EUR } from "@/lib/commerce/creators";
import { CREATOR_DISCOUNT_PCT } from "@/lib/commerce/creator-price";
import { formatAmount, type Currency } from "@/lib/pricing/products";

// Live figures for one creator, from a link only they hold: never cached, never indexed.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

const money = (minor: number, currency: string, locale: string) => formatAmount(minor, currency as Currency, locale);
const sums = (byCurrency: Record<string, number>, locale: string) =>
  Object.entries(byCurrency)
    .map(([c, m]) => money(m, c, locale))
    .join(" + ") || money(0, "eur", locale);

/**
 * A creator's own sales page, opened from the signed link we send them (scripts/creator-stats-link.mjs):
 * every sale made with their code or through their link, as it lands, and what it has earned them.
 * It is what lets a creator trust the count without taking our word for it. It names no buyer.
 */
export default async function CreatorStatsPage({ params, searchParams }: PageProps<"/[currency]/[locale]/creators/stats">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("growth.creators.stats");
  const { t: token } = await searchParams;
  const secret = linkSecret();
  const admin = getSupabaseAdminClient();
  const code = secret && typeof token === "string" ? await verifyToken("creator-stats", token, secret) : null;
  const stats = code && admin ? await creatorStats(admin, code) : null;

  if (!stats)
    return (
      <div className="mx-auto w-full max-w-xl px-5 py-20 sm:px-8">
        <h1 className="display-lg">{t("badTitle")}</h1>
        <p className="mt-4 text-lg text-ink-soft">{t("badBody", { email: BRAND.supportEmail })}</p>
      </div>
    );

  const date = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const monthName = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" });
  const total = stats.months.reduce(
    (acc, m) => {
      acc.sales += m.sales;
      for (const [c, v] of Object.entries(m.earned)) acc.earned[c] = (acc.earned[c] ?? 0) + v;
      return acc;
    },
    { sales: 0, earned: {} as Record<string, number> },
  );
  const productName = (s: CreatorSale) => (t.has(`products.${s.kind ?? s.product}`) ? t(`products.${s.kind ?? s.product}`) : t.has(`products.${s.product}`) ? t(`products.${s.product}`) : s.product);

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20" data-testid="creator-stats">
      <p className="text-eyebrow text-ink-soft">{t("eyebrow")}</p>
      <h1 className="mt-3 display-lg">{t("title", { name: stats.name })}</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-soft">
        {t("sub", { code: stats.code, pct: CREATOR_DISCOUNT_PCT, commission: stats.commissionPct })}
      </p>
      {!stats.active ? <p className="mt-4 rounded-lg bg-coral/10 px-4 py-3 text-sm">{t("inactive")}</p> : null}

      <dl className="mt-10 grid grid-cols-2 gap-6 border-y border-line py-7">
        <div>
          <dt className="text-sm text-ink-soft">{t("totalSales")}</dt>
          <dd className="mt-1 font-display text-4xl">{total.sales}</dd>
        </div>
        <div>
          <dt className="text-sm text-ink-soft">{t("totalEarned")}</dt>
          <dd className="mt-1 font-display text-4xl">{sums(total.earned, locale)}</dd>
        </div>
      </dl>

      <h2 className="mt-12 font-display text-2xl">{t("byMonth")}</h2>
      {stats.months.length === 0 ? (
        <p className="mt-3 text-ink-soft">{t("none")}</p>
      ) : (
        <table className="mt-4 w-full text-left text-sm">
          <thead className="text-ink-soft">
            <tr className="border-b border-line">
              <th className="py-2 font-medium">{t("month")}</th>
              <th className="py-2 font-medium">{t("sales")}</th>
              <th className="py-2 font-medium">{t("paid")}</th>
              <th className="py-2 text-right font-medium">{t("earned")}</th>
            </tr>
          </thead>
          <tbody>
            {stats.months.map((m) => (
              <tr key={m.month} className="border-b border-line/60">
                <td className="py-2.5">{monthName.format(new Date(`${m.month}-01T00:00:00Z`))}</td>
                <td className="py-2.5">
                  {m.sales}
                  {m.refunded ? <span className="ml-1 text-xs text-muted-foreground">{t("refundedCount", { n: m.refunded })}</span> : null}
                </td>
                <td className="py-2.5">{sums(m.paid, locale)}</td>
                <td className="py-2.5 text-right font-semibold">{sums(m.earned, locale)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2 className="mt-12 font-display text-2xl">{t("everySale")}</h2>
      <p className="mt-1 text-sm text-ink-soft">{t("everySaleNote")}</p>
      {stats.sales.length === 0 ? (
        <p className="mt-3 text-ink-soft">{t("none")}</p>
      ) : (
        <ul className="mt-4 divide-y divide-line/60 text-sm">
          {stats.sales.map((s, i) => (
            <li key={`${s.at}-${i}`} className="flex items-baseline justify-between gap-4 py-2.5">
              <span className="min-w-0">
                <span className="text-ink-soft">{date.format(new Date(s.at))}</span> · {productName(s)}
              </span>
              <span className={s.refunded ? "shrink-0 text-muted-foreground line-through" : "shrink-0 font-medium"}>
                {money(s.amount, s.currency, locale)}
                {s.refunded ? <span className="ml-1 text-xs no-underline">{t("refunded")}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-12 text-sm leading-relaxed text-muted-foreground">{t("howPaid", { commission: stats.commissionPct, min: CREATOR_PAYOUT_MIN_EUR, email: BRAND.supportEmail })}</p>
    </div>
  );
}
