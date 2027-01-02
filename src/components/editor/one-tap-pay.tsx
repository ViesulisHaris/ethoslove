"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { CheckoutElementsProvider, ExpressCheckoutElement, useCheckoutElements } from "@stripe/react-stripe-js/checkout";
import type { GiftLocale } from "@/lib/gift/schema";
import { env } from "@/lib/env";
import { freeTestEvent, track } from "@/lib/analytics/track";
import { rememberPayClick, type PayArm } from "@/lib/editor/pay-sheet-split";
import { rememberLetterClick, type KeepArm } from "@/lib/editor/keep-split";
import { adTrack } from "@/lib/analytics/ads";
import { consentSentence } from "@/lib/stripe/line-items";
import { startOneTapCheckout, useCheckoutError } from "@/components/pricing/checkout";
import type { CheckoutRequest } from "@/components/pricing/offers";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { stripeFor, walletHere, WALLETS_ONLY, whenWalletReady, type Wallet } from "@/components/pricing/wallet";

// Moved beside stripeFor (components/pricing/wallet.ts) so the share screen's card can ask too.
export { walletHere };

/** Offered to everyone once NEXT_PUBLIC_ONE_TAP is "on"; before that, only on an editor opened with ?onetap=1. */
function offered(): boolean {
  return env.oneTap || new URLSearchParams(window.location.search).get("onetap") === "1";
}

// Stripe.js (stripeFor) loads with the pay sheet, and only in a browser that may have a wallet: Stripe
// alone knows whether there is a card in it (whenWalletReady). The privacy policy's cookie section says so.

type Sale = { template: string; product: string; bump: boolean; second: boolean; reply: boolean; guest: boolean; total: number; category: string; currency: string; letterArm?: "note" | "classic" | null; payArm?: PayArm | null; keepArm?: KeepArm | null };

/**
 * One-tap Apple Pay or Google Pay on the pay sheet, under the pay button that opens Stripe's page.
 * Stripe's own page asks for the withdrawal tickbox; here nothing of Stripe's would, so the box is
 * ours and comes first, and only where Stripe says the button will follow: nobody ticks it to be told
 * there is no wallet. The button appears once it is ticked, from a session the server makes only
 * then (api/stripe/checkout, `oneTap`). Paying sends the buyer to the same success page as Stripe's
 * page does, so the gift publishes itself the same way.
 */
export function OneTapPay({ request, locale, disabled, sale, onRefused, onPaying }: {
  request: CheckoutRequest;
  locale: GiftLocale;
  disabled: boolean;
  sale: Sale;
  /** The server wouldn't make the session: the sheet forgets a lower price that has ended, as its own button does. */
  onRefused: (error: string) => void;
  /** The wallet's payment is going through (or has stopped): the sheet's other pay buttons wait, so nothing is paid twice. */
  onPaying: (paying: boolean) => void;
}) {
  const t = useTranslations("editor.publishSheet");
  const key = env.stripePublishableKey;
  // Rendered in the browser only (the pay sheet loads this with ssr: false), so this reads the page.
  const [wallet] = useState<Wallet | null>(() => (offered() ? walletHere() : null));
  const [here, setHere] = useState(false);
  const [ticked, setTicked] = useState(false);
  // One session per plan and bump: changing either asks for a new one, which the button re-mounts on.
  const want = JSON.stringify(request);
  const [session, setSession] = useState<{ want: string; secret: string } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  // While the wallet's payment goes through, the box stays as it is: unticking it would take the button away mid-payment.
  const [paying, setPaying] = useState(false);
  const showCheckoutError = useCheckoutError();

  useEffect(() => {
    if (!wallet || !key || here || sale.total <= 0) return;
    return whenWalletReady(key, locale, { amount: sale.total, currency: sale.currency }, () => setHere(true));
    // The total moves with every option on the sheet; whether there is a wallet doesn't depend on it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wallet, key, here, locale, sale.currency, sale.total > 0]);

  const ready = session?.want === want ? session.secret : null;
  const asking = ticked && !disabled && !ready && failed !== want;
  useEffect(() => {
    if (!asking) return;
    let live = true;
    startOneTapCheckout(request).then((result) => {
      if (!live) return;
      if ("clientSecret" in result) setSession({ want, secret: result.clientSecret });
      else {
        setFailed(want);
        track("one_tap_failed", { template: sale.template, product: sale.product, guest: sale.guest, why: "session" });
        onRefused(result.error);
        showCheckoutError(result.error);
      }
    });
    return () => {
      live = false;
    };
    // `want` stands for `request`: the same request asks once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asking, want]);

  if (!wallet || !key || !here) return null;
  return (
    <div className="mt-4" data-testid="one-tap">
      <p className="flex items-center gap-3 text-xs text-muted-foreground">
        <span aria-hidden="true" className="h-px flex-1 bg-line" />
        {wallet === "apple" ? t("oneTapApple") : t("oneTapGoogle")}
        <span aria-hidden="true" className="h-px flex-1 bg-line" />
      </p>
      {/* The sentence Stripe's page shows by its own tickbox, word for word (lib/stripe/line-items.ts). */}
      <label className="mt-3 flex cursor-pointer items-start gap-3 text-left text-xs leading-normal text-muted-foreground">
        <input
          type="checkbox"
          checked={ticked}
          disabled={disabled || paying}
          onChange={(e) => {
            setTicked(e.target.checked);
            // Ticked again after a session couldn't be made: asked for again.
            setFailed(null);
            if (e.target.checked) track("one_tap_ticked", { template: sale.template, product: sale.product, guest: sale.guest });
          }}
          className="size-5 shrink-0 accent-coral"
          data-testid="one-tap-consent"
        />
        <span>
          {consentSentence(request.product, locale)}{" "}
          <Link href="/legal/terms" target="_blank" className="underline underline-offset-2 hover:text-ink">
            {t("oneTapTerms")}
          </Link>
        </span>
      </label>
      {ticked && !disabled ? (
        ready ? (
          <div className="mt-3 min-h-12">
            <CheckoutElementsProvider key={ready} stripe={stripeFor(key, locale)} options={{ clientSecret: ready }}>
              <Buttons
                sale={sale}
                onPaying={(on) => {
                  setPaying(on);
                  onPaying(on);
                }}
                onError={() => showCheckoutError("declined")}
              />
            </CheckoutElementsProvider>
          </div>
        ) : failed === want ? null : (
          <Waiting className="mt-3" />
        )
      ) : null}
    </div>
  );
}

function Waiting({ className }: { className?: string }) {
  return (
    <p className={cn("flex h-12 items-center justify-center", className)} role="status">
      <Loader2 aria-hidden="true" className="size-4 animate-spin text-muted-foreground" />
    </p>
  );
}

/** How long Stripe may take to say whether there is a button before the sheet says to use the one above. */
const ANSWER_WAIT_MS = 12_000;

function Buttons({ sale, onPaying, onError }: { sale: Sale; onPaying: (paying: boolean) => void; onError: () => void }) {
  const t = useTranslations("editor.publishSheet");
  const checkout = useCheckoutElements();
  // Stripe says, once its button has looked, whether there is one to show here after all.
  const [none, setNone] = useState(false);
  const [answered, setAnswered] = useState(false);
  // Counted once per button: Stripe may say the same thing again as the sheet re-renders.
  const said = useRef<"shown" | "unavailable" | null>(null);
  const say = (what: "shown" | "unavailable") => {
    if (said.current === what) return;
    said.current = what;
    track(what === "shown" ? "one_tap_button_shown" : "one_tap_unavailable", { template: sale.template, product: sale.product, guest: sale.guest });
  };
  // No answer at all (a connection that stalls) is said too, in words, and never left as a spinner. A
  // button that comes later still shows.
  useEffect(() => {
    if (answered) return;
    const timer = window.setTimeout(() => {
      setAnswered(true);
      setNone(true);
      track("one_tap_failed", { template: sale.template, product: sale.product, guest: sale.guest, why: "slow" });
    }, ANSWER_WAIT_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one wait per button
  }, [answered]);
  const failedToLoad = checkout.type === "error";
  useEffect(() => {
    if (failedToLoad) say("unavailable");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `say` only reads a ref and the sale
  }, [failedToLoad]);
  if (checkout.type === "error") return <p className="text-center text-sm text-ink">{t("oneTapNone")}</p>;
  return (
    <div className="relative">
      {answered ? null : <Waiting className="absolute inset-x-0 top-0" />}
      <ExpressCheckoutElement
        options={{
          paymentMethods: WALLETS_ONLY,
          buttonType: { applePay: "buy", googlePay: "buy" },
          buttonHeight: 48,
          buttonTheme: undefined,
          layout: undefined,
          paymentMethodOrder: undefined,
        }}
        onAvailablePaymentMethodsChange={(event) => {
          setAnswered(true);
          setNone(!event.paymentMethods);
          say(event.paymentMethods ? "shown" : "unavailable");
        }}
        onLoadError={() => {
          setAnswered(true);
          setNone(true);
          say("unavailable");
        }}
        onCancel={() => track("one_tap_cancelled", { template: sale.template, product: sale.product, guest: sale.guest })}
        onConfirm={async (event) => {
          if (checkout.type !== "success") {
            event.paymentFailed({ reason: "fail" });
            return;
          }
          onPaying(true);
          track("pay_clicked", { template: sale.template, product: sale.product, bump: sale.bump, second: sale.second, reply: sale.reply, guest: sale.guest, oneTap: true });
          if (sale.letterArm) track(freeTestEvent(sale.template, "pay", sale.letterArm), { guest: sale.guest, oneTap: true });
          if (sale.keepArm) {
            track(sale.keepArm === "keep" ? "letter_pay_keep" : "letter_pay_plain", { guest: sale.guest, oneTap: true });
            rememberLetterClick(sale.keepArm);
          }
          if (sale.payArm) {
            track(sale.payArm === "one" ? "pay_one_clicked" : "pay_classic_clicked", { template: sale.template, guest: sale.guest, oneTap: true });
            rememberPayClick(sale.payArm);
          }
          adTrack({ name: "InitiateCheckout", contents: [{ id: sale.template, category: sale.category }], value: sale.total / 100, currency: sale.currency.toUpperCase() });
          // Paid, Stripe takes the buyer to the success page; anything else frees the sheet again.
          const result = await checkout.checkout.confirm({ expressCheckoutConfirmEvent: event }).catch(() => null);
          if (result?.type === "success") return;
          onPaying(false);
          onError();
        }}
      />
      {none ? <p className="text-center text-sm text-muted-foreground">{t("oneTapNone")}</p> : null}
    </div>
  );
}
