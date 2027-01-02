import { INVITE_CODE_PATTERN } from "@/lib/commerce/codes";
import { creatorDiscounts, creatorPrice } from "@/lib/commerce/creator-price";
import { UPGRADE_CREDITED } from "@/lib/commerce/pricing";
import type { PublishDecision } from "@/lib/gift/publish";
import type { MembershipSummary } from "@/lib/membership/types";
import { BUMP, PRODUCTS, SECOND_GIFT, bumpAmount, templateProduct, type Currency, type MembershipPlan, type ProductId } from "@/lib/pricing/products";
import { membershipState, needsPayment } from "@/components/membership/status";

/**
 * What the paywall, the pricing page and the account page offer, worked out from the catalogue
 * (lib/pricing/products.ts) and nothing else, so a price on a page is the price checkout charges.
 * Pure, so the rules are unit tested and every surface draws the same offer.
 */

/**
 * The body POST /api/stripe/checkout takes. Amounts never travel: the server reads its catalogue.
 * A discount code travels as its creator's ref ("c-<code>"), and the server works out what it takes
 * off itself; a reply to a paid gift is free without checkout.
 */
export type CheckoutRequest = {
  product: ProductId;
  /** Ethos for Two's plan. The server decides whether it is a subscription or the one-time year. */
  plan?: MembershipPlan;
  templateSlugs?: string[];
  packId?: string;
  addEverything?: boolean;
  /** The second gift's template, picked on the pay sheet (SECOND_GIFT). */
  secondSlug?: string;
  returnTo?: string;
  locale?: "en" | "es";
  currency?: Currency;
  ref?: string;
  /** A gift card's personal touch, printed with the code in the buyer's email. */
  giftCard?: { recipientName?: string; note?: string };
  /** The pay sheet showed a personal price from an offer email and asks checkout for it (lib/commerce/personal-price.ts). */
  personalPrice?: boolean;
  /** The pay sheet showed the regional price and asks checkout for it, with the device's time zone (lib/pricing/regional.ts). */
  regionalPrice?: boolean;
  timeZone?: string;
  /** Two more gifts added to this gift ("Or this one and your next two"), for a reader a reminder e-mail brought. */
  addPair?: boolean;
};

export type CheckoutResult = { url: string } | { error: string };

/** Why checkout didn't open, as a key under money.checkoutErrors. */
export type CheckoutError =
  | "alreadyOwned"
  | "alreadyMember"
  | "paymentIssue"
  | "notOnSale"
  | "signIn"
  | "tooMany"
  | "unavailable"
  | "network"
  | "personalPriceEnded"
  | "regionalPriceEnded"
  | "generic";

export function checkoutErrorKey(error: string): CheckoutError {
  switch (error) {
    case "already_owned":
      return "alreadyOwned";
    case "already_member":
      return "alreadyMember";
    // Stripe is still collecting their last payment: a second subscription would charge twice.
    case "payment_issue":
      return "paymentIssue";
    // A page from before the switch changed (the monthly plan while subscriptions are off, the old pass while they're on).
    case "not_on_sale":
      return "notOnSale";
    case "sign_in_required":
    case "unauthenticated":
      return "signIn";
    case "rate_limited":
      return "tooMany";
    case "payments_not_configured":
      return "unavailable";
    // The personal price from an offer email ended, or bought its one gift, while the sheet was open.
    case "personal_price_ended":
    case "personal_price_unavailable":
      return "personalPriceEnded";
    case "regional_price_unavailable":
      return "regionalPriceEnded";
    case "network":
      return "network";
    default:
      return "generic";
  }
}

/** The limits POST /api/stripe/checkout puts on a gift card's name and note. */
export const GIFT_CARD_NAME_MAX = 60;
export const GIFT_CARD_NOTE_MAX = 300;

/** The gift card's name and note as checkout takes them: trimmed, capped, and left out when empty. */
export function giftCardTouch(recipientName: string, note: string): CheckoutRequest["giftCard"] {
  const name = recipientName.trim().slice(0, GIFT_CARD_NAME_MAX);
  const text = note.trim().slice(0, GIFT_CARD_NOTE_MAX);
  if (!name && !text) return undefined;
  return { ...(name ? { recipientName: name } : {}), ...(text ? { note: text } : {}) };
}

/** The row for the gift being made: the template itself, or, when the template is free, its extras. */
export type TemplatePlan = "single" | "extras";
/** Every template, forever: at full price, or for the difference when earlier purchases count. */
export type EverythingPlan = "everything" | "upgrade";
export type PaywallPlan = TemplatePlan | EverythingPlan;

export type UpgradeQuote = { amount: number; currency: Currency };

export function templatePlan(tier: "free" | "premium"): TemplatePlan {
  return templateProduct(tier);
}

/**
 * The "every template" row. The upgrade replaces it only when it is really cheaper, in the currency
 * on the page: a quote in another currency can't be compared, and one at the full price is just
 * Everything under a longer name.
 */
export function everythingPlan(currency: Currency, upgrade: UpgradeQuote | null | undefined): { plan: EverythingPlan; amount: number } {
  const full = PRODUCTS.everything.amounts[currency];
  if (upgrade && upgrade.currency === currency && upgrade.amount > 0 && upgrade.amount < full) return { plan: "upgrade", amount: upgrade.amount };
  return { plan: "everything", amount: full };
}

/**
 * The row the paywall opens on: this gift's own, unless every template already costs no more than it
 * (a returning buyer's upgrade for the difference). Opening on the dearer row that gives less would
 * only cost them money.
 */
export function defaultPaywallPlan(forTemplate: TemplatePlan, all: { plan: EverythingPlan; amount: number }, currency: Currency): PaywallPlan {
  return all.plan === "upgrade" && all.amount <= PRODUCTS[forTemplate].amounts[currency] ? "upgrade" : forTemplate;
}

/**
 * The order bump rides along with a single template or a "make it special", and takes the order to
 * exactly Everything's price. It is only offered while that is what every template costs this buyer:
 * once earlier purchases come off Everything (the upgrade row), the template plus the bump would cost
 * more than the upgrade for the same thing.
 */
export function bumpOffered(plan: PaywallPlan, all: { plan: EverythingPlan }): boolean {
  return BUMP.onto.includes(plan) && all.plan === "everything";
}

/**
 * "Or pick any three": a premium-template offer, and only while three cost less than every template
 * does for this buyer (an upgrade for the difference can cost less than three).
 */
export function pick3Offered(tier: "free" | "premium", currency: Currency, all: { amount: number }): boolean {
  return tier === "premium" && PRODUCTS.pick3.amounts[currency] < all.amount;
}

/**
 * The second gift rides along with a single template and never with the bump, which already covers
 * every template.
 */
export function secondOffered(plan: PaywallPlan, bumpOn: boolean): boolean {
  return SECOND_GIFT.onto.includes(plan) && !bumpOn;
}

/**
 * What the pay button says: the plan, plus the bump when it is shown and ticked (then Everything's
 * price), or plus the second gift when that is.
 */
export function payTotal(plan: PaywallPlan, planAmount: number, bumpOn: boolean, currency: Currency, secondOn = false): number {
  if (bumpOn && BUMP.onto.includes(plan)) return planAmount + bumpAmount(plan, currency);
  return planAmount + (secondOn && secondOffered(plan, bumpOn) ? SECOND_GIFT.amounts[currency] : 0);
}

/**
 * What the pay button says with a discount code in force: each line with the code's share off,
 * rounded on its own, exactly as checkout charges it (lib/commerce/plan.ts). A plan the code doesn't
 * cover (the upgrade) keeps its price.
 */
export function payTotalWithCode(plan: PaywallPlan, planAmount: number, bumpOn: boolean, currency: Currency, secondOn: boolean, pct: number): number {
  if (pct <= 0 || !creatorDiscounts(plan)) return payTotal(plan, planAmount, bumpOn, currency, secondOn);
  if (bumpOn && BUMP.onto.includes(plan)) return creatorPrice(planAmount, pct) + creatorPrice(bumpAmount(plan, currency), pct);
  return creatorPrice(planAmount, pct) + (secondOn && secondOffered(plan, bumpOn) ? creatorPrice(SECOND_GIFT.amounts[currency], pct) : 0);
}

/** The checkout body for a paywall choice. The bump goes with the template rows only, the second gift with a single. */
export function paywallRequest(input: { plan: PaywallPlan; slug: string; bump: boolean; second?: string | null }): Pick<CheckoutRequest, "product" | "templateSlugs" | "addEverything" | "secondSlug"> {
  const forTemplate = input.plan === "single" || input.plan === "extras";
  return {
    product: input.plan,
    templateSlugs: forTemplate ? [input.slug] : [],
    ...(forTemplate && input.bump ? { addEverything: true } : {}),
    ...(input.second && secondOffered(input.plan, input.bump) ? { secondSlug: input.second } : {}),
  };
}

/** The pricing page's pick-three picker, opened with this template already chosen, coming back to the gift afterwards. */
export function pick3Href(slug: string, returnTo: string): string {
  return `/pricing?${new URLSearchParams({ template: slug, plan: "pick3", return: returnTo }).toString()}`;
}

/**
 * Whether a signed-out sender is shown the pay panel on the send screen and pays as a guest, or is
 * asked to sign in first. A guest pays for whatever in the gift is paid, where payments are on,
 * with one exception: a group card (a draft that holds notes on a template made for them). Its
 * price is not the guest panel's: that panel sells the template, or Everything, and neither sends a
 * card with notes in it, so "Pay and send" there took the money and then asked for more. A group
 * card belongs to an account anyway (its notes and its link hang off one), so the sender signs in
 * and is shown the group card's own price.
 */
export function guestPaysOnSheet(sheet: { wouldNeedPayment: boolean; paymentsEnabled: boolean; groupDraft: boolean }): boolean {
  return sheet.wouldNeedPayment && sheet.paymentsEnabled && !sheet.groupDraft;
}

/**
 * Whether the send screen asks an Etsy buyer for their order number where it would otherwise let the
 * gift go out free. What they bought is the full version, footer off, also of a free template (The
 * Letter, Constellations: docs/marketing/ETSY.md), and with nothing paid in the gift there is no pay
 * panel to hold the "Bought on Etsy" box: until 2 Jan 2027 they were asked only to sign in, and the
 * gift they had paid for went out with the free one's footer. Signed in, it waits for the account's
 * answer, and is never shown to one that has the template's unlock: the order is on it already.
 */
export function etsyBoxOnFreeGift(sheet: {
  etsy: boolean;
  tier: "free" | "premium";
  authed: boolean;
  /** The pay panel is shown to this guest: it holds the box itself. */
  guestCanPay: boolean;
  supabaseConfigured: boolean;
  paymentsEnabled: boolean;
  inApp: boolean;
  groupDraft: boolean;
  /** The account has the template's unlock; null until that is known. */
  unlocked: boolean | null;
  /** lib/gift/publish.ts's rule for a signed-in sender; null until their entitlement is known. */
  decision: PublishDecision | null;
}): boolean {
  if (!sheet.etsy || sheet.tier !== "free" || !sheet.supabaseConfigured || !sheet.paymentsEnabled || sheet.inApp || sheet.groupDraft) return false;
  if (!sheet.authed) return !sheet.guestCanPay;
  return sheet.unlocked === false && sheet.decision?.ok === true;
}

/**
 * What the send screen says of a group card, for a draft that holds a group's notes on a template
 * made for them. With group cards on: the sign-in line that says a card is sent from an account,
 * and for a signed-in sender who has not paid for it, the card's own pay panel. With them off the
 * product is not on sale and its words are not in the page (src/i18n/client-namespaces.ts,
 * GROUP_WORDS), so the screen reads none of them: the sign-in line is the plain one, and where the
 * pay panel would be is the sentence checkout itself answers for something not on sale. Never the
 * usual pay panel either way: its prices do not send a card with notes in it.
 */
export function groupOnSheet(sheet: { groupEnabled: boolean; groupDraft: boolean; needsGroup: boolean }): { signIn: "group" | "plain" | null; pay: "panel" | "not_on_sale" | null } {
  return {
    signIn: sheet.groupDraft ? (sheet.groupEnabled ? "group" : "plain") : null,
    pay: sheet.needsGroup ? (sheet.groupEnabled ? "panel" : "not_on_sale") : null,
  };
}

/**
 * Whether the publish sheet is asking for money, the only time it may promise "One payment, no
 * subscription": a guest shown the paywall (or the sign-in that names the price on the way to it),
 * or a signed-in sender whose gift needs an unlock they can pay for here (Stripe, or the App Store's
 * sheet inside the app). A free template with nothing paid in it, a free reply, a template they
 * already own, a gift still being filled in and a build without payments ask for nothing.
 */
export function publishAsksForMoney(sheet: {
  authed: boolean;
  supabaseConfigured: boolean;
  inApp: boolean;
  paymentsEnabled: boolean;
  /** Something in the gift is paid for: a premium template that isn't a free reply, an extra, no footer. */
  wouldNeedPayment: boolean;
  /** lib/gift/publish.ts's rule for a signed-in sender; null until their entitlement is known. */
  decision: PublishDecision | null;
  /** The sheet sends this gift on a gift already paid for ("It's already paid for." in place of the pay panel). */
  giftReady?: boolean;
}): boolean {
  // A guest pays on the website only: inside the app they sign in first, and are asked after.
  if (!sheet.authed) return sheet.supabaseConfigured && !sheet.inApp && sheet.paymentsEnabled && sheet.wouldNeedPayment;
  // The decision still says payment_required, but nothing is asked for: the gift is already paid.
  if (sheet.giftReady) return false;
  return sheet.decision !== null && !sheet.decision.ok && sheet.decision.reason === "payment_required" && (sheet.paymentsEnabled || sheet.inApp);
}

/**
 * "Send one back" from a paid premium gift opens /create/<slug>?reply=<token> (lib/commerce/
 * reply-token.ts). The browser can't open a token, only tell one from junk: the server decides
 * whether it holds. Same shape as the server's REPLY_TOKEN_PATTERN.
 */
const REPLY_TOKEN_SHAPE = /^[A-Za-z0-9_-]{40,256}$/;

export function replyTokenFrom(value: string | null | undefined): string | undefined {
  const token = value?.trim();
  return token && REPLY_TOKEN_SHAPE.test(token) ? token : undefined;
}

/**
 * Where the editor picks up after signing in or paying: publishing, with the draft it was opened on.
 * A reply keeps a draft of its own, and is opened as one from this address (opensAsReply,
 * lib/editor/reply-seed.ts): by its token while that makes it free, or by `true` when it is paid for
 * like any other gift. A gift opened by its id, in My gifts or from an email, is named by `gift`
 * (comesBackBy, lib/editor/store.ts). Without any of them the template's own draft opens, which can
 * be a gift for someone else, and publishes by itself.
 *
 * Never `ref=reply`: a cancelled payment puts the buyer's own ref there (returnUrls,
 * lib/stripe/line-items.ts), a creator's code included, and docs/marketing/LOOP-KPI.md counts by it.
 */
export function resumePath(slug: string, reply?: string | boolean, gift?: string | null): string {
  const as = typeof reply === "string" && reply ? `&reply=${encodeURIComponent(reply)}` : reply ? "&reply=1" : "";
  return `/create/${slug}?resume=publish${as}${gift ? `&gift=${encodeURIComponent(gift)}` : ""}`;
}

/**
 * The send screen of a gift opened by its id, from an email or from My gifts: it waits for its button.
 * The date and the password chosen for a draft are kept only on the device it was paid on, and this
 * address may be opened on another.
 */
export function sendScreenPath(slug: string, gift: string): string {
  return `/create/${slug}?resume=open&gift=${encodeURIComponent(gift)}`;
}

const GIFT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Which gift an address made by resumePath leads to, in either language; null for any other page. */
export function resumedGift(path: string | null | undefined): { slug: string; reply?: string | true; gift?: string } | null {
  const [, slug, query] = /^(?:\/es)?\/create\/([a-z0-9-]+)\?([^#]*)/.exec(path ?? "") ?? [];
  const search = new URLSearchParams(query);
  if (!slug || search.get("resume") !== "publish") return null;
  const reply = search.get("reply");
  const gift = search.get("gift");
  return { slug, reply: replyTokenFrom(reply) ?? (reply === "1" ? true : undefined), gift: gift && GIFT_ID.test(gift) ? gift : undefined };
}

/**
 * A pricing FAQ entry (messages pricing.faq). `id` marks the ones that depend on what is on sale:
 * "giftcard" while gift cards are sold, "subscriptions" while Ethos for Two is a subscription, and
 * "pass" while it is the one-time year instead. A question answered both ways has one of each.
 */
export type FaqItem = { q: string; a: string; id?: string; /** "forTwo": listed under Ethos for Two on /pricing. */ group?: "forTwo" };

/**
 * The questions worth asking: none about the gift card while it isn't sold, and each Ethos for Two answer only for the way it is sold now.
 * Generic over the entry so the catalogue's own JSON type (where `group` reads as a plain string) goes through as it is.
 */
export function pricingFaq<T extends Pick<FaqItem, "id">>(faq: readonly T[], onSale: { giftCards: boolean; subscriptions: boolean }): T[] {
  return faq.filter((item) => {
    if (item.id === "giftcard") return onSale.giftCards;
    if (item.id === "subscriptions") return onSale.subscriptions;
    if (item.id === "pass") return !onSale.subscriptions;
    return true;
  });
}

/**
 * The plan the pricing page opens on: yearly, unless the link asked for monthly and monthly is on
 * sale. While subscriptions are off there is only the year.
 */
export function initialPlan(value: string | null | undefined, subscriptions: boolean): MembershipPlan {
  return subscriptions && value === "monthly" ? "monthly" : "yearly";
}

/** The checkout body for Ethos for Two: the product and the plan, and never an amount. */
export function membershipRequest(plan: MembershipPlan): Pick<CheckoutRequest, "product" | "plan"> {
  return { product: "membership", plan };
}

/** Inside this many days of its end, a pass's owner is offered the renewal (while subscriptions are off). */
export const PASS_RENEW_WITHIN_DAYS = 30;
const DAY = 86_400_000;

/** The member card's line on the pricing page, a key under membership.member. */
export type HeroMemberLine =
  | "monthlyRenews"
  | "yearlyRenews"
  | "ends"
  | "passRuns"
  | "appStore"
  | "appStoreEnds"
  | "appStoreBilling"
  | "paymentFailed"
  | "paused"
  | "processing";

/**
 * What the pricing page's Ethos for Two shows a signed-in visitor, from GET /api/entitlements'
 * membership read through membershipState (the account section reads it the same way): the offer
 * to buy (nobody's member, or a membership that has ended), a pass year to renew (only while
 * subscriptions are off, in its last 30 days or when the link asked for it: a renewal is a year
 * from its end), or what they already have. Pure, so each case is unit tested.
 */
export type HeroMemberState =
  | { kind: "buy" }
  | { kind: "renew"; endsAt: string }
  | { kind: "partner" }
  | { kind: "member"; line: HeroMemberLine; date: string | null; needsPayment: boolean };

export function heroMemberState(membership: MembershipSummary | null, context: { subscriptions: boolean; renewAsked: boolean; now: number }): HeroMemberState {
  const state = membershipState(membership);
  const member = (line: HeroMemberLine, date: string | null = null): HeroMemberState => ({ kind: "member", line, date, needsPayment: needsPayment(state) });
  switch (state.kind) {
    case "none":
      return { kind: "buy" };
    case "partner":
      return { kind: "partner" };
    case "processing":
      return member("processing");
    case "renewing":
      return member(state.plan === "monthly" ? "monthlyRenews" : "yearlyRenews", state.date);
    case "cancelling":
      return member("ends", state.date);
    case "pastDue":
      return member("paymentFailed", state.date);
    case "paused":
      return member("paused");
    case "appStore":
      return member("appStore", state.date);
    case "appStoreEnding":
      return member("appStoreEnds", state.date);
    case "appStoreBilling":
      return member("appStoreBilling", state.date);
    case "pass": {
      const lastDays = Date.parse(state.date) - context.now <= PASS_RENEW_WITHIN_DAYS * DAY;
      // A pass bought on the web renews as a pass only while the pass is what's sold; with
      // subscriptions on, a running pass can't be carried into one (docs/MEMBERSHIP.md 8).
      if (state.web && !context.subscriptions && (lastDays || context.renewAsked)) return { kind: "renew", endsAt: state.date };
      return member("passRuns", state.date);
    }
  }
}

/** A partner invite from the link they were sent, pasted whole, or from the bare code. */
export function inviteCodeFrom(input: string): string | null {
  const value = input.trim();
  let code = value;
  try {
    code = new URL(value).searchParams.get("code") ?? "";
  } catch {
    // Not a link: the code itself.
  }
  code = code.trim().toLowerCase();
  return INVITE_CODE_PATTERN.test(code) ? code : null;
}

/** What a finished checkout handed over, which is what the success page talks about. */
export type PurchaseOutcome = "gift" | "everything" | "pass" | "membership" | "giftcard" | "pack";

export function purchaseOutcome(sold: { product: ProductId; bump: boolean }): PurchaseOutcome {
  if (sold.product === "pass" || sold.product === "membership" || sold.product === "giftcard" || sold.product === "pack") return sold.product;
  // The order bump and the upgrade both end in "*": the buyer now has every template.
  if (sold.product === "everything" || sold.product === "upgrade" || sold.bump) return "everything";
  return "gift";
}

/**
 * Whether a finished checkout is one the success page follows with "every template for the
 * difference": a single, a pick three or "make it special" (what counts towards the upgrade), and
 * not one that already took the bump, which made it Everything. Two more gifts count towards the
 * upgrade but are bought on the share screen, and their success page has its own ending.
 */
export function upgradesAfter(sold: { product: ProductId; bump: boolean }): boolean {
  return (UPGRADE_CREDITED as readonly string[]).includes(sold.product) && sold.product !== "pair" && !sold.bump;
}

/**
 * Checkout's own rule for a return address (api/stripe/checkout): a path on this site. Browsers read
 * "/\evil.example" as "//evil.example" and drop tabs and newlines, so those are refused with "//".
 * A path checkout would refuse is replaced here, before it can turn a purchase into an error.
 */
const SAME_SITE_PATH = /^\/(?![/\\])[^\\\s\p{Cc}]*$/u;
const RETURN_PATH_MAX = 300;

export function safeReturnPath(value: string | null | undefined, fallback: string): string {
  return value && value.length <= RETURN_PATH_MAX && SAME_SITE_PATH.test(value) ? value : fallback;
}

/**
 * Why a redemption failed, as a key under money.redeem.errors, from POST /api/gift-cards/redeem's
 * error (lib/commerce/gift-cards.ts) or its status. Anything unknown reads as a general failure.
 */
export type RedeemError = "notFound" | "used" | "expired" | "voided" | "owned" | "signIn" | "tooMany" | "generic";

export function redeemErrorKey(error: string | undefined, status?: number): RedeemError {
  if (status === 401) return "signIn";
  if (status === 429) return "tooMany";
  switch (error) {
    case "not_found":
    case "invalid_code":
    case "invalid_input":
      return "notFound";
    case "already_redeemed":
      return "used";
    case "expired":
      return "expired";
    case "voided":
      return "voided";
    case "already_owned":
      return "owned";
    case "sign_in_required":
    case "unauthenticated":
      return "signIn";
    case "rate_limited":
      return "tooMany";
    default:
      return "generic";
  }
}

/**
 * Which "you already have one" to say (POST /api/for-two/join's has_own 409): another couple's
 * membership they joined, which they can leave; their own that ends on a date; or their own that
 * renews by itself. Cancelling keeps a membership to its period end, so "cancel yours first" was
 * never advice that worked. A body without the details (an older server) gets the renewing words.
 */
export function hasOwnMessage(body: Record<string, unknown>): { key: "hasOwn" | "hasOwnUntil" | "hasOwnPartner"; endsAt: string | null } {
  if (body.role === "partner") return { key: "hasOwnPartner", endsAt: null };
  const endsAt = typeof body.endsAt === "string" && !Number.isNaN(Date.parse(body.endsAt)) ? body.endsAt : null;
  return endsAt ? { key: "hasOwnUntil", endsAt } : { key: "hasOwn", endsAt: null };
}

/** Why joining a pass failed, as a key under money.join.errors (lib/commerce/passes.ts joinPass). */
export type JoinError = "notFound" | "taken" | "own" | "hasOwn" | "expired" | "signIn" | "tooMany" | "generic";

export function joinErrorKey(error: string | undefined, status?: number): JoinError {
  if (status === 401) return "signIn";
  if (status === 429) return "tooMany";
  switch (error) {
    case "not_found":
    case "invalid_code":
    case "invalid_input":
      return "notFound";
    case "taken":
      return "taken";
    case "own_pass":
      return "own";
    // They have an Ethos for Two of their own running: two memberships for one person would pay twice.
    case "has_own":
      return "hasOwn";
    case "expired":
      return "expired";
    case "sign_in_required":
    case "unauthenticated":
      return "signIn";
    case "rate_limited":
      return "tooMany";
    default:
      return "generic";
  }
}
