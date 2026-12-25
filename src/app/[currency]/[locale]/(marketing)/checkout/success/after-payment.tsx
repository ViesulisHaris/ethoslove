"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Loader2, Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { track } from "@/lib/analytics/track";
import { takePayClick } from "@/lib/editor/pay-sheet-split";
import { takeLetterClick } from "@/lib/editor/keep-split";
import { rememberPaidHere } from "@/lib/editor/paid-here";
import { upgradeStarting } from "@/components/pricing/upgrade-after-purchase";
// Long enough for "Unlocked." to be read, and for the analytics script to send the purchase before
// the page goes; short enough that the gift is still the next thing they see.
import { CONTINUE_AFTER_MS } from "./continue-timing";

const TRACKED_KEY = "ethos:purchase-tracked";
/**
 * Ethos for Two still being switched on when the page was drawn: the page asks the server again this
 * often, this many times, then stops and says where it will be (the server already waited a moment).
 */
const ARRIVING_EVERY_MS = 2500;
const ARRIVING_REFRESHES = 4;

/**
 * purchase_completed, once per checkout session: reopening the page (the receipt email links back
 * to it, and phones restore tabs) must not count the same sale twice.
 */
export function TrackPurchase({ sessionId, product, bump }: { sessionId: string; product: string; bump: boolean }) {
  useEffect(() => {
    try {
      const seen = window.sessionStorage.getItem(TRACKED_KEY);
      if (seen === sessionId) return;
      window.sessionStorage.setItem(TRACKED_KEY, sessionId);
    } catch {
      // Storage refused: count it anyway, a rare double beats a missing sale.
    }
    track("purchase_completed", { product, bump });
    // And to the pay panel the tap came from, when this tab remembers one (lib/editor/pay-sheet-split.ts).
    const arm = takePayClick();
    if (arm) track(arm === "one" ? "pay_one_paid" : "pay_classic_paid", { product });
    // And to the version of the Letter's send screen it came from (lib/editor/keep-split.ts).
    const letter = takeLetterClick();
    if (letter) track(letter === "keep" ? "letter_paid_keep" : "letter_paid_plain", { product });
  }, [sessionId, product, bump]);
  return null;
}

/** This browser made this payment, whoever is signed in after it: the send screen knows by its number (lib/editor/paid-here.ts). */
export function RememberPaid({ purchaseId }: { purchaseId: string }) {
  useEffect(() => rememberPaidHere(purchaseId), [purchaseId]);
  return null;
}

/**
 * A guest who just paid for a gift goes straight back to it, signed in, where it publishes itself.
 * The redirect waits a moment in the browser rather than on the server, so the sale is counted first.
 */
export function AutoContinue({ href }: { href: string }) {
  const t = useTranslations("money.success");
  useEffect(() => {
    // Not while the upgrade's own checkout is opening: whoever tapped it stays with it.
    const id = window.setTimeout(() => {
      if (!upgradeStarting()) window.location.replace(href);
    }, CONTINUE_AFTER_MS);
    return () => window.clearTimeout(id);
  }, [href]);
  return (
    <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground" role="status">
      <Loader2 aria-hidden="true" className="size-4 animate-spin" />
      {t("redirecting")}
    </p>
  );
}

/** The gift card's code, big enough to read out, with copy and share (the share carries the redeem link). */
export function GiftCardCode({ code, redeemUrl, redeemAt }: { code: string; redeemUrl: string; redeemAt: string }) {
  const t = useTranslations("money.success");
  const tInvite = useTranslations("money.invite");
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // The code is on screen to copy by hand.
    }
  };
  const share = async () => {
    if (!navigator.share) return void copy();
    try {
      await navigator.share({ text: code, url: redeemUrl });
    } catch {
      // Dismissed.
    }
  };

  return (
    <div className="mt-8 w-full max-w-sm rounded-3xl border border-rose/20 bg-blush-paper p-5 text-left" data-testid="giftcard-code">
      <p className="text-eyebrow text-rose-ink">{t("codeLabel")}</p>
      <p className="mt-2 font-mono text-2xl tracking-[0.12em] text-forest select-all">{code}</p>
      <p className="mt-1 text-[13px] text-forest/65">{t("redeemAt", { url: redeemAt })}</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" onClick={copy} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-forest text-sm font-semibold text-cream hover:bg-forest-raised">
          {copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
          <span aria-live="polite">{copied ? t("copied") : t("copyCode")}</span>
        </button>
        <button type="button" onClick={share} className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-forest text-sm font-semibold text-forest hover:bg-forest hover:text-cream">
          <Share2 aria-hidden="true" className="size-4" />
          {tInvite("share")}
        </button>
      </div>
    </div>
  );
}

/**
 * The membership a paid checkout started isn't readable yet: ask the server again in a moment (the
 * page re-renders in place, and this goes once it is there), a few times, then say where it will be
 * rather than spin for ever. Never a reload loop: the count lives here, and stops.
 */
export function RefreshWhileArriving() {
  const t = useTranslations("membership.success.arriving");
  const router = useRouter();
  const [asked, setAsked] = useState(0);
  const done = asked >= ARRIVING_REFRESHES;
  useEffect(() => {
    if (done) return;
    const id = window.setTimeout(() => {
      setAsked((n) => n + 1);
      router.refresh();
    }, ARRIVING_EVERY_MS);
    return () => window.clearTimeout(id);
  }, [asked, done, router]);
  return (
    <p className="mt-6 flex max-w-md items-center justify-center gap-2 text-sm text-muted-foreground" role="status" data-testid="membership-arriving">
      {done ? null : <Loader2 aria-hidden="true" className="size-4 shrink-0 animate-spin" />}
      {done ? t("late") : t("wait")}
    </p>
  );
}
