/**
 * The ways back to a gift that has been paid for. Checkout's own, the "One step left" email and the
 * card in My gifts all used to name only the template, whose page opens whatever gift this device has
 * there and, back from paying, sends it by itself. A gift opened in My gifts and paid for was left
 * behind: its buyer met an empty editor, or another gift went out in its place (25 Dec 2026, played on
 * the live version). And once a gift was out, loading the tab again, which a phone does by itself
 * after a trip to Messages, opened the send screen on nothing at all.
 *
 * Straight back from checkout a draft goes out by itself, as it always has. From the email or the card
 * the send screen opens and waits for its button: the date and the password chosen for a draft are
 * kept only on the device it was paid on, and the email may be opened on another.
 *
 * The page, the route and the list themselves, against the in-memory database; checkout's addresses
 * are the ones the real checkout is made with. What the editor keeps and sends is in
 * publish-lost-draft.test.ts.
 */
import { readFileSync } from "node:fs";
import { NextRequest } from "next/server";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";
import { planCheckout } from "@/lib/commerce/plan";
import { addressOnceSent, addressThatWaits, goesOutByItself } from "@/lib/editor/back-from-paying";
import { oneTapSessionParams, sessionParams } from "@/lib/stripe/line-items";
import { FakeDb } from "./helpers/fake-db";

const world = vi.hoisted(() => ({
  user: null as { id: string; email: string; app_metadata: object } | null,
  client: null as unknown,
  stripe: null as unknown,
  configured: true,
  headers: new Headers(),
}));
vi.mock("server-only", () => ({}));
vi.mock("next/server", async (original) => ({ ...(await original<typeof import("next/server")>()), after: () => {} }));
vi.mock("next/cache", () => ({ revalidatePath: () => {}, unstable_cache: (fn: unknown) => fn }));
vi.mock("next/headers", () => ({ headers: async () => world.headers }));
vi.mock("next-intl/server", () => ({ getTranslations: async () => (key: string) => key, setRequestLocale: () => {}, getLocale: async () => "en" }));
vi.mock("@/lib/env", async (original) => {
  const real = await original<typeof import("@/lib/env")>();
  return { ...real, isConfigured: { ...real.isConfigured, get supabase() { return world.configured; }, stripe: true, ai: false } };
});
vi.mock("@/lib/supabase/server", () => ({ getSupabaseServerClient: async () => world.client, bearerToken: async () => null }));
vi.mock("@/lib/supabase/admin", () => ({ getSupabaseAdminClient: () => world.client }));
vi.mock("@/lib/supabase/configured", () => ({ SUPABASE_CONFIGURED: true }));
vi.mock("@/lib/auth/get-user", () => ({ getCurrentUser: async () => world.user }));
vi.mock("@/lib/rate-limit", () => ({ rateLimit: async () => true }));
vi.mock("@/lib/stripe/server", () => ({ getStripe: () => world.stripe, stripeProductIds: () => ({}) }));
vi.mock("@/lib/email/notify", () => ({ notifyPublished: async () => {}, sendGroupSigned: async () => true }));
vi.mock("@/lib/proof/proof", () => ({ shownReactions: async () => [] }));
vi.mock("@/components/shared/ad-pixels", () => ({ AdTemplateView: () => null }));
vi.mock("@/i18n/client-messages", () => ({ GroupMessages: ({ children }: { children: ReactNode }) => children }));
vi.mock("@/components/editor/editor-shell", () => ({ EditorShell: () => null }));
/** Leaving for another page, as Next does it: by throwing. */
class Sent extends Error {
  constructor(readonly to: { href: string | { pathname: string; query: Record<string, string> }; locale: string }) {
    super("redirect");
  }
}
vi.mock("@/i18n/navigation", () => ({
  redirect: (to: Sent["to"]) => {
    throw new Sent(to);
  },
}));

const { resumePath, resumedGift, sendScreenPath } = await import("@/components/pricing/offers");
const { EditorShell } = await import("@/components/editor/editor-shell");
const { default: CreatePage } = await import("@/app/[currency]/[locale]/(editor)/create/[templateSlug]/page");
const { GET: finish } = await import("@/app/api/checkout/finish/route");
const { signToken } = await import("@/lib/lifecycle/links");
const { listPaidUnsent } = await import("@/lib/gift/dashboard");
const { isPublished, supabasePublishReminderStore } = await import("@/lib/commerce/publish-reminders");

const SLUG = "bouquet";
const BUYER = { id: "11111111-1111-4111-8111-111111111111", email: "mia@example.test", app_metadata: {} };
const OTHER = { id: "22222222-2222-4222-8222-222222222222", email: "other@example.test", app_metadata: {} };
const LEO = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
/** Leo's gift on its send screen, which waits. */
const waiting = `/create/${SLUG}?resume=open&gift=${LEO}`;
const GONE = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const PURCHASE = "33333333-3333-4333-8333-333333333333";
const SESSION = "cs_test_leo";
const NOW = Date.parse("2026-12-25T12:00:00.000Z");
const ago = (minutes: number) => new Date(NOW - minutes * 60_000).toISOString();

const giftRow = (over: Record<string, unknown> = {}) => ({
  id: LEO,
  short_id: "leo234ab",
  user_id: BUYER.id,
  template_slug: SLUG,
  status: "draft",
  data: {},
  unlock_at: null,
  timezone: null,
  password_hash: null,
  updated_at: ago(20),
  ...over,
});
const purchaseRow = (over: Record<string, unknown> = {}) => ({
  id: PURCHASE,
  user_id: BUYER.id,
  product: "single",
  status: "paid",
  template_slugs: [SLUG],
  stripe_session_id: SESSION,
  store: "stripe",
  created_at: ago(15),
  ...over,
});

/** The checkout this buyer paid in, as the real one is made for the address the send screen gave it. */
function checkout(returnTo: string, { oneTap = false } = {}): Partial<Stripe.Checkout.Session> {
  const plan = planCheckout({ product: "single", templateSlugs: [SLUG], currency: "eur" }, { signedIn: true, ownedForever: [], purchases: [], creatorCode: null, giftCardsOnSale: true });
  if (!plan.ok) throw new Error(plan.error);
  const params = sessionParams(plan, { purchaseId: PURCHASE, userId: BUYER.id, email: null, locale: "en", origin: "https://ethos.test", returnTo, automaticTax: false, productIds: {} });
  return oneTap ? { id: SESSION, success_url: null, return_url: oneTapSessionParams(params).return_url } : { id: SESSION, success_url: params.success_url };
}
const retrieve = vi.fn();
/** Stripe answers with this checkout, or not at all. */
const stripeHas = (session: Partial<Stripe.Checkout.Session> | null) =>
  retrieve.mockImplementation(async (id: string) => {
    if (!session || id !== session.id) throw new Error("No such checkout.session");
    return session;
  });

let fake: FakeDb;
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  vi.stubEnv("VIEWER_HASH_SECRET", "a-secret-of-these-tests");
  world.user = BUYER;
  world.configured = true;
  world.headers = new Headers();
  world.stripe = { checkout: { sessions: { retrieve } } };
  fake = new FakeDb({ gifts: [giftRow()], purchases: [purchaseRow()], profiles: [{ id: BUYER.id, email: BUYER.email }] });
  world.client = {
    from: (table: string) => fake.db.from(table as never),
    rpc: (name: string, args: Record<string, unknown>) => fake.rpc(name, args),
    auth: { admin: { generateLink: async () => ({ data: { properties: { hashed_token: "one-time" } }, error: null }) } },
  };
  stripeHas(checkout(resumePath(SLUG, undefined, LEO)));
});
afterEach(() => {
  retrieve.mockReset();
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("the editor's page, at the address a payment comes back to", () => {
  type Editor = ReactElement<{ remote: { id: string; updatedAt?: string; readAt?: string } | null }>;
  const editorIn = (node: ReactNode): Editor | null => {
    if (Array.isArray(node)) return node.map(editorIn).find(Boolean) ?? null;
    if (!isValidElement<{ children?: ReactNode }>(node)) return null;
    return node.type === EditorShell ? (node as Editor) : editorIn(node.props.children);
  };
  const render = (query: Record<string, string>, locale = "en") =>
    CreatePage({ params: Promise.resolve({ currency: "usd", locale, templateSlug: SLUG }), searchParams: Promise.resolve(query) } as never);
  /** The gift it opens ("the page's own" when it is given none), or the page it sends them on to. */
  const opens = async (query: Record<string, string>, locale = "en") => {
    try {
      return editorIn(await render(query, locale))!.props.remote?.id ?? "the page's own";
    } catch (left) {
      if (left instanceof Sent) return left.to;
      throw left;
    }
  };

  it("opens the gift it names, and says when that was last changed", async () => {
    expect(await opens({ resume: "publish", gift: LEO })).toBe(LEO);
    expect(await opens({ resume: "open", gift: LEO })).toBe(LEO);
    expect(editorIn(await render({ resume: "publish", gift: LEO }))!.props.remote).toMatchObject({ updatedAt: ago(20), readAt: ago(0) });
  });

  it("doesn't call a sent gift changed because its recipient opened it", async () => {
    // Sent an hour ago, put right on the laptop half an hour ago, and opened just now: the clean-up after
    // that marks the row with when its sender last changed it, and every edit takes the mark off again.
    fake.tables.gifts = [giftRow({ status: "live", published_at: ago(60), storage_pruned_at: ago(30), updated_at: ago(3) })];
    expect(editorIn(await render({ resume: "publish", gift: LEO }))!.props.remote).toMatchObject({ updatedAt: ago(30) });
    fake.tables.gifts = [giftRow({ status: "live", published_at: ago(60), storage_pruned_at: null, updated_at: ago(3) })];
    expect(editorIn(await render({ resume: "publish", gift: LEO }))!.props.remote).toMatchObject({ updatedAt: ago(3) });
    // A draft again after a refund keeps an old mark, which says nothing about its edits.
    fake.tables.gifts = [giftRow({ status: "draft", published_at: ago(60), storage_pruned_at: ago(50), updated_at: ago(3) })];
    expect(editorIn(await render({ resume: "publish", gift: LEO }))!.props.remote).toMatchObject({ updatedAt: ago(3) });
  });

  it("shows My gifts when that gift can't be opened, never the page's own gift, which would go out in its place", async () => {
    expect(await opens({ resume: "publish", gift: GONE })).toEqual({ href: "/dashboard", locale: "en" });
    expect(await opens({ resume: "open", gift: GONE })).toEqual({ href: "/dashboard", locale: "en" });
    fake.tables.gifts = [giftRow({ user_id: OTHER.id })];
    expect(await opens({ resume: "publish", gift: LEO }, "es")).toEqual({ href: "/dashboard", locale: "es" });
  });

  it("asks somebody signed out to sign in, and brings them back to it", async () => {
    world.user = null;
    expect(await opens({ resume: "publish", gift: LEO, ref: "c-maya" }, "es")).toEqual({ href: { pathname: "/login", query: { next: resumePath(SLUG, undefined, LEO) } }, locale: "es" });
    expect(await opens({ resume: "open", gift: LEO })).toEqual({ href: { pathname: "/login", query: { next: waiting } }, locale: "en" });
  });

  it("stays where it is when it is only drawn again after a gift went out, from a fresh draft when its own was gone", async () => {
    // Publishing refreshes My gifts, and Next then draws the page it was sent from again, at its old address.
    world.headers = new Headers({ "next-action": "40a1" });
    expect(await opens({ resume: "publish", gift: GONE })).toBe("the page's own");
    expect(await opens({ resume: "open", gift: GONE })).toBe("the page's own");
  });

  it("opens the page's own gift for everyone else, as before", async () => {
    expect(await opens({ resume: "publish" })).toBe("the page's own");
    expect(await opens({})).toBe("the page's own");
    // Only opened, not come back from paying: nothing goes out by itself there.
    expect(await opens({ gift: GONE })).toBe("the page's own");
    world.user = null;
    expect(await opens({ resume: "publish" })).toBe("the page's own");
    // A copy of the site with no accounts connected has nowhere to send them.
    world.configured = false;
    expect(await opens({ resume: "publish", gift: LEO })).toBe("the page's own");
  });
});

describe("what goes out by itself", () => {
  it("is a draft its sender comes straight back to after paying or signing in, and nothing they only open", () => {
    expect(goesOutByItself({ resume: true, status: "draft", keptHere: true })).toBe(true);
    expect(goesOutByItself({ resume: false, status: "draft", keptHere: true })).toBe(false);
  });

  it("is never a gift on a device that has no copy of it: its date and its password could be missing", () => {
    expect(goesOutByItself({ resume: true, status: "draft", keptHere: false })).toBe(false);
  });

  it("is never a gift that is out already: only its sender's tap changes that", () => {
    for (const status of ["live", "scheduled"] as const) expect(goesOutByItself({ resume: true, status, keptHere: true })).toBe(false);
  });
});

describe("the address of a send screen that waits", () => {
  it("is never taken for the one that sends by itself", () => {
    expect(sendScreenPath(SLUG, LEO)).toBe(waiting);
    expect(resumedGift(waiting)).toBeNull();
  });

  it("is where a gift ends up that can't go out by itself: this device has a copy of it by the time the tab loads again", () => {
    expect(addressThatWaits(`https://tryethos.io${resumePath(SLUG, undefined, LEO)}`)).toBe(`https://tryethos.io${waiting}`);
    expect(addressThatWaits(`https://tryethos.io/es${resumePath(SLUG, undefined, LEO)}`)).toBe(`https://tryethos.io/es${waiting}`);
  });
});

describe("the address once the gift is out", () => {
  it("opens that gift when the tab is loaded again, and sends nothing", () => {
    expect(addressOnceSent("https://tryethos.io/create/bouquet?resume=publish", LEO)).toBe(`https://tryethos.io/create/bouquet?gift=${LEO}`);
    expect(addressOnceSent("https://tryethos.io/es/create/bouquet?resume=publish&ref=c-maya", LEO)).toBe(`https://tryethos.io/es/create/bouquet?ref=c-maya&gift=${LEO}`);
    expect(addressOnceSent(`https://tryethos.io${waiting}`, LEO)).toBe(`https://tryethos.io/create/bouquet?gift=${LEO}`);
    // Its draft had gone meanwhile, and it went out under a new id.
    expect(addressOnceSent(`https://tryethos.io/create/bouquet?resume=publish&gift=${GONE}`, LEO)).toBe(`https://tryethos.io/create/bouquet?gift=${LEO}`);
  });

  it("stays as it is for a gift sent from the editor itself", () => {
    expect(addressOnceSent("https://tryethos.io/create/bouquet", LEO)).toBeNull();
    expect(addressOnceSent(`https://tryethos.io/create/bouquet?gift=${LEO}`, LEO)).toBeNull();
  });
});

describe('"Publish my gift" in the "One step left" email', () => {
  const tap = async ({ lang = "", until = NOW / 1000 + 86_400 } = {}) => {
    const token = await signToken("publish-finish", `${PURCHASE}:${Math.floor(until)}`, "a-secret-of-these-tests");
    const answer = await finish(new NextRequest(`https://ethos.test/api/checkout/finish?t=${token}${lang ? `&l=${lang}` : ""}`));
    const to = new URL(answer.headers.get("location")!);
    return to.pathname + to.search;
  };

  it("opens the gift that was paid for when it is one from My gifts, on its send screen", async () => {
    expect(await tap()).toBe(waiting);
    expect(await tap({ lang: "es" })).toBe(`/es${waiting}`);
    // Paid with Apple Pay or Google Pay on the pay panel.
    stripeHas(checkout(resumePath(SLUG, undefined, LEO), { oneTap: true }));
    expect(await tap()).toBe(waiting);
  });

  it("does so signed out too, by the same one-time sign-in, and after the button's time by signing in", async () => {
    world.user = null;
    const to = new URL(await tap(), "https://ethos.test");
    expect([to.pathname, to.searchParams.get("next")]).toEqual(["/auth/confirm", waiting]);
    const late = new URL(await tap({ until: NOW / 1000 - 60 }), "https://ethos.test");
    expect([late.pathname, late.searchParams.get("next")]).toEqual(["/login", waiting]);
  });

  it("opens a reply as the reply, and a gift made on the template's page there, both as before", async () => {
    stripeHas(checkout(resumePath(SLUG, true)));
    expect(await tap()).toBe(resumePath(SLUG, true));
    stripeHas(checkout(resumePath(SLUG)));
    expect(await tap()).toBe(resumePath(SLUG));
  });

  it("opens the template's page when the gift can't be told, or isn't there any more, as it did before", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    stripeHas(null);
    expect(await tap()).toBe(resumePath(SLUG));
    // Whoever tapped is waiting: Stripe is asked once, and not for long.
    expect(retrieve.mock.lastCall?.[2]).toEqual({ timeout: 3000, maxNetworkRetries: 0 });

    stripeHas(checkout(resumePath(SLUG, undefined, GONE)));
    expect(await tap()).toBe(resumePath(SLUG));
    stripeHas(checkout(resumePath(SLUG, undefined, LEO)));
    fake.tables.gifts = [giftRow({ user_id: OTHER.id })];
    expect(await tap()).toBe(resumePath(SLUG));

    // Bought from another page, or for another template since: not an address of this gift's.
    for (const elsewhere of ["/pricing", "/dashboard", resumePath("vinyl", undefined, LEO)]) {
      stripeHas(checkout(elsewhere));
      expect(await tap()).toBe(resumePath(SLUG));
    }
    // Bought on Etsy: no checkout of ours.
    fake.tables.purchases = [purchaseRow({ stripe_session_id: null, store: "etsy" })];
    retrieve.mockClear();
    expect(await tap()).toBe(resumePath(SLUG));
    expect(retrieve).not.toHaveBeenCalled();
  });

  it("still opens the gift when the database can't say whether it is there: its page finds out", async () => {
    fake.failNext("gifts", "select");
    fake.failNext("gifts", "select");
    expect(await tap()).toBe(waiting);
  });

  it("shows My gifts once it has been sent, so a second tap doesn't ask for it again", async () => {
    for (const status of ["live", "scheduled"]) {
      fake.tables.gifts = [giftRow({ status, published_at: ago(5), updated_at: ago(5) })];
      expect(await tap()).toBe("/dashboard");
      expect(await tap({ lang: "es" })).toBe("/es/dashboard");
    }
    // Sent before, and paid for more on it since: that is what is waiting.
    fake.tables.gifts = [giftRow({ status: "live", published_at: ago(60), updated_at: ago(60) })];
    expect(await tap()).toBe(waiting);
    // Another template's gift says nothing about this one.
    fake.tables.gifts = [giftRow(), giftRow({ id: GONE, template_slug: "vinyl", status: "live", published_at: ago(5), updated_at: ago(5) })];
    expect(await tap()).toBe(waiting);
  });

  it("doesn't take an older gift for it because that one was opened, or came due, since", async () => {
    // Made by a guest: this gift is on their device alone, and My gifts would show them nothing.
    stripeHas(checkout(resumePath(SLUG)));
    fake.tables.gifts = [giftRow({ id: GONE, status: "live", published_at: ago(3 * 1440), storage_pruned_at: ago(5), updated_at: ago(5) })];
    expect(await tap()).toBe(resumePath(SLUG));
  });
});

describe("the gift paid for and not sent, in My gifts", () => {
  it("is there, and the email goes, when an older gift of that template was only opened by its recipient since", async () => {
    const reminded = async () => !isPublished({ userId: BUYER.id, slug: SLUG, createdAt: Date.parse(ago(15)) }, await supabasePublishReminderStore(world.client as never, null).publishedSince([BUYER.id], Date.parse(ago(300))));
    const older = (over: Record<string, unknown>) => (fake.tables.gifts = [giftRow(), giftRow({ id: GONE, status: "live", published_at: ago(3 * 1440), ...over })]);
    older({ storage_pruned_at: ago(3 * 1440), updated_at: ago(5) });
    expect(await listPaidUnsent(BUYER.id)).toEqual([{ slug: SLUG, href: waiting }]);
    expect(await reminded()).toBe(true);

    // Changed by its sender since: what was paid for may be in it already. So it stays, opened or not.
    for (const changed of [{ storage_pruned_at: null, updated_at: ago(5) }, { storage_pruned_at: ago(5), updated_at: ago(2) }]) {
      older(changed);
      expect(await listPaidUnsent(BUYER.id)).toEqual([]);
      expect(await reminded()).toBe(false);
    }
  });

  it("leads to the gift that was paid for: one from My gifts, a reply, or the one on the template's page", async () => {
    expect(await listPaidUnsent(BUYER.id)).toEqual([{ slug: SLUG, href: waiting }]);
    stripeHas(checkout(resumePath(SLUG, true)));
    expect(await listPaidUnsent(BUYER.id)).toEqual([{ slug: SLUG, href: resumePath(SLUG, true) }]);
    stripeHas(checkout(resumePath(SLUG)));
    expect(await listPaidUnsent(BUYER.id)).toEqual([{ slug: SLUG, href: resumePath(SLUG) }]);
  });

  it("leads to the template's page when that gift is gone: its own address would only lead back here", async () => {
    fake.tables.gifts = [];
    expect(await listPaidUnsent(BUYER.id)).toEqual([{ slug: SLUG, href: resumePath(SLUG) }]);
  });

  it("asks Stripe nothing for anyone without one, and shows My gifts all the same when Stripe doesn't answer", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    stripeHas(null);
    expect(await listPaidUnsent(BUYER.id)).toEqual([{ slug: SLUG, href: resumePath(SLUG) }]);
    retrieve.mockClear();
    fake.tables.gifts = [giftRow({ status: "live", updated_at: ago(5) })];
    expect(await listPaidUnsent(BUYER.id)).toEqual([]);
    fake.tables.purchases = [];
    expect(await listPaidUnsent(BUYER.id)).toEqual([]);
    expect(retrieve).not.toHaveBeenCalled();
  });
});

// Read from the source: the send screen needs a browser, and tests/unit has none.
describe("the send screen", () => {
  const source = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
  const sheet = source("src/components/editor/publish-sheet.tsx");
  const shell = source("src/components/editor/editor-shell.tsx");

  it("gives every payment and sign-in the address that names this gift", () => {
    expect(sheet).toContain("const next = resumePath(slug, asReply, state.comesBackBy());");
    // Checkout from the pay panel, the group card's and the step that keeps the photos, the Etsy order's box, and signing in.
    expect(sheet.match(/returnTo(?:=\{|: )next\b/g)).toHaveLength(5);
    expect(sheet).toContain("<AuthForm mode=\"login\" next={next} compact bare />");
    expect(sheet).not.toMatch(/returnTo=\{(?!next\})/);
  });

  it("sends by itself only what goesOutByItself says, and then changes the address once", () => {
    expect(sheet).toContain("(appUnlocked || goesOutByItself({ resume, status: state.status, keptHere: state.keptHere }))");
    expect(sheet).toMatch(/state\.markPublished\(result\.data\.shortId, result\.data\.status, \{[^}]*\}\);\n\s*onSent\(result\.giftId\);/);
    // The sheet is held open before the address that opened it goes. Next takes a new address on only when it isn't handed its own state back.
    expect(shell).toMatch(/onSent=\{\(giftId\) => \{\s*const sent = addressOnceSent\(window\.location\.href, giftId\);\s*if \(!sent\) return;[\s\S]*?setPublishOpen\(true\);[\s\S]*?window\.history\.replaceState\(null, "", sent\);\s*\}\}/);
  });

  it("opens at both addresses, with the gift as it was left on this device, and sends by itself at one of them", () => {
    expect(shell).toContain('const back = search.get("resume");');
    expect(shell).toContain('const resumePublish = back === "publish";');
    // Only once this visit has read the gift: the store still holds it as this tab had it before, and
    // what is on the send screen is written down as the newest.
    expect(shell).toContain('open={publishOpen || ((resumePublish || back === "open") && loaded && ready && authed && !resumeDismissed)}');
    expect(shell).toMatch(/\.init\(initArgs\)\n\s*\.then\(\(\) => \{\n\s*if \(active\) setLoaded\(true\);/);
    expect(shell).toContain('back: new URLSearchParams(window.location.search).has("resume"),');
    // Not the device it was left on: it waits, whatever the tab does from here.
    expect(shell).toContain('if (active && resumePublish && !useEditor.getState().keptHere) window.history.replaceState(null, "", addressThatWaits(window.location.href));');
    // What is on the screen is written down before anyone can leave it to pay.
    expect(sheet).toMatch(/if \(open && hydrated\) useEditor\.getState\(\)\.saveHere\(\);\n\s*\}, \[open, hydrated\]\);/);
  });

  it("draws the form while the store holds the gift this page opened, whichever row that gift is in", () => {
    expect(shell).toContain("const ready = useEditor((s) => holdsGift(s, slug, remote?.id ?? null));");
  });
});
