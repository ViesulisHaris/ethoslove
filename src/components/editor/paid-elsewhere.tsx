"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { keepAsWritten } from "@/components/shared/keep-as-written";
import type { PaidElsewhere } from "@/lib/commerce/paid-elsewhere";
import { askPaidElsewhere, paidHere } from "@/lib/editor/paid-here";
import { useEditor } from "@/lib/editor/store";

/**
 * What another account holds of this template, in a browser that has paid (lib/editor/paid-here.ts);
 * null for everyone else, who is never asked about. The answer is asked for as soon as `enabled`, so
 * it is normally in before the send screen opens, and again for another account. The pay panel never
 * waits for it: no answer, or a late one, leaves the screen as it is.
 */
export function usePaidElsewhere(slug: string, userId: string | null, enabled: boolean): PaidElsewhere | null {
  const [answer, setAnswer] = useState<{ for: string; paid: PaidElsewhere | null } | null>(null);
  const [visit, setVisit] = useState(0);
  const account = `${slug}:${userId ?? ""}`;
  useEffect(() => {
    const purchases = enabled ? paidHere() : [];
    if (purchases.length === 0) return;
    let live = true;
    const ask = async () => {
      const paid = await askPaidElsewhere(purchases, slug);
      if (!live) return;
      // Said only when signing in there finds this gift again.
      const follows = paid !== null && (await useEditor.getState().canKeepOnPage());
      if (live) setAnswer({ for: account, paid: follows ? paid : null });
    };
    void ask();
    return () => {
      live = false;
    };
  }, [account, slug, enabled, visit]);
  // Back from paying with the browser's own Back button: the page is restored as it was left, unpaid.
  useEffect(() => {
    const back = (e: PageTransitionEvent) => {
      if (e.persisted) setVisit((n) => n + 1);
    };
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, []);
  return enabled && answer?.for === account ? answer.paid : null;
}

/**
 * "You've already paid for this one.": above the pay panel, which stays as it is. `next` is where
 * the gift publishes by itself once signed in (offers.ts resumePath), as on the page after paying.
 * This gift takes its place there as they leave, and not before: nothing they only looked at moves.
 */
export function PaidElsewhereNotice({ email, next }: { email: string; next: string }) {
  const t = useTranslations("editor.publishSheet.elsewhere");
  // Another gift was started on that page meanwhile, in another tab: it would be the one to go out.
  const [taken, setTaken] = useState(false);
  const leave = (e: MouseEvent) => {
    if (useEditor.getState().keepOnPage()) return;
    e.preventDefault();
    setTaken(true);
  };
  if (taken) return null;
  return (
    <section className="mt-7 rounded-xl border border-ink bg-card p-4 sm:p-5" data-testid="paid-elsewhere">
      <p className="flex items-start gap-2.5 font-display text-2xl leading-tight">
        <Check aria-hidden="true" className="mt-1 size-5 shrink-0 text-moss" />
        <span className="text-balance">{t("title")}</span>
      </p>
      <p className="mt-2 text-base text-ink-soft [overflow-wrap:anywhere]">{t.rich("detail", { email, who: keepAsWritten })}</p>
      <Button asChild className="mt-4 h-auto min-h-12 w-full rounded-full py-3 text-center text-base whitespace-normal">
        <Link href={`/login?next=${encodeURIComponent(next)}`} onClick={leave} onAuxClick={leave}>
          {t("signIn")}
        </Link>
      </Button>
    </section>
  );
}
