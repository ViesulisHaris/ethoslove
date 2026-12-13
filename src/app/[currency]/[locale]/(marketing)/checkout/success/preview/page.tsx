import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { BackToGift, SignInWhileHere, UpgradeAfterPurchase } from "@/components/pricing/upgrade-after-purchase";
import { isUpgradePreviewState, previewUpgrade } from "@/components/pricing/upgrade-preview-fixtures";
import { PairSuccessButtons } from "../pair-success";

export const metadata: Metadata = { robots: { index: false } };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/**
 * Development only: the success page after a single, a pick three or "make it special", with the
 * upgrade card in each of its states (?state=single|pick3|extras|birthday|earlier|until; ?state=pair
 * for the ending after two more gifts, which has no card,
 * ?currency=eur|usd|gbp, ?guest=1 for a guest's way back to the gift, ?auto=<ms> for that way
 * back going by itself, and ?here=1 for the background sign-in the real page starts as it opens
 * beside it), for screenshots and the e2e tests, which never finish a real checkout (the
 * dev server's database is production). The card's button talks to the real route, which a test
 * answers itself. NODE_ENV is inlined at build: in production this page is a 404.
 */
export default async function UpgradePreviewPage({ params, searchParams }: PageProps<"/[currency]/[locale]/checkout/success/preview">) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { locale } = await params;
  setRequestLocale(locale);
  const query = await searchParams;
  const state = one(query.state) ?? "single";
  if (state === "pair") return <PairPreview />;
  if (!isUpgradePreviewState(state)) notFound();
  const upgrade = previewUpgrade(state, one(query.currency));
  const t = await getTranslations("checkout");
  const tm = await getTranslations("money.success");
  const returnTo = "/create/bouquet?resume=publish";
  const sessionId = "cs_test_previewpreviewpreview";
  // ?auto=<ms>: the guest's way back goes by itself after that long, as on the real page (900).
  const auto = Number(one(query.auto));
  const autoAfterMs = Number.isFinite(auto) && auto > 0 ? auto : undefined;

  return (
    <div className="container-narrow flex flex-col items-center py-24 text-center">
      <div className="grid size-16 place-items-center rounded-full bg-moss/10">
        <Check aria-hidden="true" className="size-7 text-moss" />
      </div>
      <h1 className="mt-6 display-lg">{t("paid.title")}</h1>
      <p className="mt-3 max-w-md text-muted-foreground">{t("paid.detail")}</p>
      {one(query.guest) === "1" ? (
        <>
          {/* As the real page draws a guest with the card: the background sign-in, then the way back. */}
          {one(query.here) === "1" ? <SignInWhileHere sessionId={sessionId} returnTo={returnTo} /> : null}
          <BackToGift sessionId={sessionId} returnTo={returnTo} label={tm("toGift")} autoAfterMs={autoAfterMs} />
        </>
      ) : (
        <Button asChild className="mt-8 h-12 rounded-full px-6">
          <Link href={returnTo}>{tm("toGift")}</Link>
        </Button>
      )}
      {upgrade ? <UpgradeAfterPurchase sessionId={sessionId} returnTo={returnTo} upgrade={upgrade} /> : null}
    </div>
  );
}

/** The real page's ending for a paid pair, as it draws it. */
async function PairPreview() {
  const tp = await getTranslations("editor.share.pair");
  return (
    <div className="container-narrow flex flex-col items-center py-24 text-center">
      <div className="grid size-16 place-items-center rounded-full bg-moss/10">
        <Check aria-hidden="true" className="size-7 text-moss" />
      </div>
      <h1 className="mt-6 display-lg">{tp("readyTitle")}</h1>
      <p className="mt-3 max-w-md text-muted-foreground">{tp("readyLine")}</p>
      <PairSuccessButtons />
    </div>
  );
}
