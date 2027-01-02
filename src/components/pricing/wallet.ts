"use client";

import type { Stripe as StripeJs } from "@stripe/stripe-js";
import { loadStripe } from "@stripe/stripe-js/pure";

export type Wallet = "apple" | "google";

/**
 * The wallet this browser can pay with, as far as the page can tell without loading Stripe: Apple
 * Pay where Safari says it can, Google Pay in Chrome on Android. Never inside Instagram's or
 * Facebook's own browser: Apple Pay is switched off there, and so is Google Pay in an Android web
 * view, so the buttons would never come. Stripe makes the final call once its button loads.
 * Kept here, apart from the buttons, so a card can ask without bringing Stripe's components along
 * (the pay sheet's one-tap buttons and the share screen's "two more gifts" both ask).
 */
export function walletHere(): Wallet | null {
  const w = window as Window & { ApplePaySession?: { canMakePayments?: () => boolean } };
  try {
    if (w.ApplePaySession?.canMakePayments?.()) return "apple";
  } catch {
    // Some web views define it and then refuse the call.
  }
  const ua = navigator.userAgent;
  if (/Android/i.test(ua) && /Chrome\//.test(ua) && !/; wv\)|FBAN|FBAV|FB_IAB|Instagram|Line\//.test(ua)) return "google";
  return null;
}

/**
 * Whether Google Pay really has a card here, asked of Stripe.js without making a Checkout Session:
 * walletHere() says "google" for every Android Chrome, Google Pay set up or not, and a card that
 * asked for a session on that guess alone made one (and a pending purchase row) for every Android
 * visitor who saw it. False when Stripe.js can't load or answer. The country is the account's own
 * (Latvia, content/legal.ts); it doesn't change the answer.
 */
export async function googlePayReady(key: string, locale: "en" | "es", amount: number, currency: string): Promise<boolean> {
  try {
    const stripe = await stripeFor(key, locale);
    if (!stripe) return false;
    const request = stripe.paymentRequest({ country: "LV", currency, total: { label: "Ethos", amount }, disableWallets: ["link", "applePay", "browserCard"] });
    const can = await request.canMakePayment();
    return Boolean(can?.googlePay);
  } catch {
    return false;
  }
}

/**
 * Whether Stripe would draw an Apple Pay or Google Pay button here, asked before any box or button is
 * shown and without a Checkout Session. walletHere() only guesses: every Android Chrome and every
 * Apple device says yes, card or no card, and half the people who ticked the pay sheet's box on that
 * guess were then told there was nothing to pay with. So the same Stripe button the sheet would draw,
 * with the same "only if it is set up" rule, is made off screen and asked. `onHere` runs once, when
 * there is a wallet; with none, or when Stripe can't load, it never runs. Returns what stops the asking.
 */
export function whenWalletReady(key: string, locale: "en" | "es", sale: { amount: number; currency: string }, onHere: () => void): () => void {
  let stopped = false;
  let clear = () => {};
  const stop = () => {
    if (stopped) return; // Stripe throws when a button is destroyed twice
    stopped = true;
    clear();
  };
  stripeFor(key, locale)
    .then((stripe) => {
      if (stopped || !stripe) return;
      const host = document.createElement("div");
      host.setAttribute("aria-hidden", "true");
      host.inert = true;
      // Off screen rather than display: none, so the button is laid out as a real one would be.
      host.style.cssText = "position:fixed;left:-9999px;top:0;width:320px;height:48px;overflow:hidden";
      document.body.append(host);
      clear = () => host.remove();
      const button = stripe.elements({ mode: "payment", amount: sale.amount, currency: sale.currency }).create("expressCheckout", {
        paymentMethods: WALLETS_ONLY,
        // The narrowest button: one too wide for its box can be left out, which would read as "no wallet".
        buttonType: { applePay: "plain", googlePay: "plain" },
      });
      clear = () => {
        host.remove();
        button.destroy();
      };
      button.on("availablepaymentmethodschange", (event) => {
        // "None" can still turn into a wallet, so only a yes ends the asking.
        if (stopped || !event.paymentMethods) return;
        stop();
        onHere();
      });
      button.on("loaderror", stop);
      button.mount(host);
    })
    .catch(stop);
  return stop;
}

/** Apple Pay and Google Pay where they are set up, and nothing else: what every wallet button of ours asks Stripe for. */
export const WALLETS_ONLY = { applePay: "auto", googlePay: "auto", link: "never", paypal: "never", amazonPay: "never", klarna: "never" } as const;

// Stripe.js loads only when a wallet button may be drawn: nothing of Stripe's runs before.
// One promise for the page, whichever button asks first; a load that failed is tried again by the next.
let stripePromise: Promise<StripeJs | null> | null = null;
export function stripeFor(key: string, locale: "en" | "es"): Promise<StripeJs | null> {
  stripePromise ??= loadStripe(key, { locale }).catch((error: unknown) => {
    stripePromise = null;
    throw error;
  });
  return stripePromise;
}
