import { readFileSync } from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";
import { planCheckout, type CheckoutRequest } from "@/lib/commerce/plan";
import { sessionMetadata } from "@/lib/stripe/line-items";
import { maskEmail } from "@/lib/auth/mask-email";
import { PAID_HERE_KEY, PAID_HERE_MAX, askPaidElsewhere, paidHere, rememberPaidHere } from "@/lib/editor/paid-here";
import { legalDocs } from "@/content/legal";
import { FakeDb } from "./helpers/fake-db";
import { FakeStripe } from "./helpers/fake-stripe";

/**
 * A guest pays on this phone with an address that already has an account, so the success page asks
 * them to sign in rather than signing them in. Instead they open the "Email me this gift" link they
 * had asked for earlier, which signs the phone in with another address. That account holds nothing,
 * so the send screen asked for the same money again: on 24 Dec 2026 a buyer paid twice for one gift,
 * ten minutes apart. The phone now remembers which payments were made on it, by number only, and the
 * send screen asks the server whether another account holds this template (api/checkout/paid-elsewhere).
 */

const NOW = Date.parse("2026-12-24T19:00:00.000Z");
const MIA = { id: "aaaaaaaa-0000-4000-8000-000000000001", email: "mia.lopez@example.com" };
const OTHER = { id: "bbbbbbbb-0000-4000-8000-000000000002", email: "other@example.org" };
const FIRST = "11111111-1111-4111-8111-111111111111";
const SECOND = "22222222-2222-4222-8222-222222222222";

const state = vi.hoisted(() => ({ db: null as unknown, user: null as { id: string; email: string } | null, limited: false }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/admin", () => ({ getSupabaseAdminClient: () => state.db }));
vi.mock("@/lib/stripe/server", () => ({ getStripe: () => null, stripeProductIds: () => ({}) }));
vi.mock("@/lib/auth/get-user", () => ({ getCurrentUser: async () => state.user }));
vi.mock("@/lib/rate-limit", () => ({ rateLimit: async () => !state.limited }));
vi.mock("@/lib/email/notify", () => ({ notifyReceipt: vi.fn(async () => undefined), notifyWelcome: vi.fn(async () => undefined), sendPassWelcome: vi.fn(async () => true), sendGiftCardEmail: vi.fn(async () => true), sendMembershipWelcome: vi.fn(async () => true) }));

const { fulfilCheckoutSession } = await import("@/lib/stripe/fulfil");
const { handleStripeEvent } = await import("@/lib/stripe/events");
const route = await import("@/app/api/checkout/paid-elsewhere/route");

let fake: FakeDb;

/** A guest's finished checkout, paid with `email`, fulfilled as the success page and the webhook do. */
async function pay(email: string, r: Partial<CheckoutRequest> & Pick<CheckoutRequest, "product">, purchaseId = FIRST) {
  const plan = planCheckout({ templateSlugs: [], currency: "eur", ...r }, { signedIn: false, ownedForever: [], purchases: [], creatorCode: null, giftCardsOnSale: true });
  if (!plan.ok) throw new Error(plan.error);
  const metadata = sessionMetadata(plan, { purchaseId, userId: null, email: null, locale: "en", origin: "https://ethos.test", returnTo: "/", automaticTax: false, productIds: {} });
  const session = {
    id: `cs_test_${purchaseId.slice(0, 8)}abcdefghij`,
    mode: "payment",
    payment_status: "paid",
    amount_total: plan.total,
    currency: plan.currency,
    currency_conversion: null,
    payment_intent: `pi_${purchaseId.slice(0, 8)}`,
    customer_details: { email },
    customer_email: null,
    metadata,
    client_reference_id: purchaseId,
    created: Date.now() / 1000,
  } as unknown as Stripe.Checkout.Session;
  const result = await fulfilCheckoutSession(session);
  expect(result).toMatchObject({ ok: true });
  return purchaseId;
}

const refund = (purchaseId: string) =>
  handleStripeEvent({ id: "evt_1", type: "charge.refunded", data: { object: { id: "ch_1", object: "charge", refunded: true, payment_intent: `pi_${purchaseId.slice(0, 8)}` } } } as unknown as Stripe.Event, {
    db: fake.db,
    stripe: new FakeStripe(() => NOW).client,
    now: NOW,
    fulfil: fulfilCheckoutSession,
    recover: vi.fn(async () => false),
    send: { ended: vi.fn(async () => true), paymentProblem: vi.fn(async () => true) },
  });

const post = (body: unknown) => route.POST(new NextRequest("https://ethos.test/api/checkout/paid-elsewhere", { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json" } }));
const ask = async (purchases: string[], slug = "bouquet") => (await (await post({ purchases, slug })).json()) as { paid: unknown };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  fake = new FakeDb({ profiles: [{ ...MIA, locale: "en" }, { ...OTHER, locale: "en" }] }, NOW);
  state.db = { ...fake.db, auth: { admin: {} } };
  state.user = null;
  state.limited = false;
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("a template already paid for on this phone, with another address", () => {
  it("says so to the account signed in now, and names the address without showing it", async () => {
    await pay(MIA.email, { product: "single", templateSlugs: ["bouquet"] });
    state.user = OTHER;
    const res = await post({ purchases: [FIRST], slug: "bouquet" });
    const text = await res.text();
    expect(JSON.parse(text)).toEqual({ paid: { email: "m•••@example.com", unlocked: true } });
    // Never the address, nor any more of it, nor whose account it is.
    expect(text).not.toContain("mia");
    expect(text).not.toContain("lopez");
    expect(text).not.toContain(MIA.id);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
  });

  it("and to somebody who isn't signed in at all", async () => {
    await pay(MIA.email, { product: "single", templateSlugs: ["bouquet"] });
    expect(await ask([FIRST])).toEqual({ paid: { email: "m•••@example.com", unlocked: true } });
  });

  it("says nothing to the account that paid", async () => {
    await pay(MIA.email, { product: "single", templateSlugs: ["bouquet"] });
    state.user = MIA;
    expect(await ask([FIRST])).toEqual({ paid: null });
  });

  it("says nothing once the money went back", async () => {
    await pay(MIA.email, { product: "single", templateSlugs: ["bouquet"] });
    state.user = OTHER;
    expect(await refund(FIRST)).toMatchObject({ status: 200, handled: "ours" });
    expect(await ask([FIRST])).toEqual({ paid: null });
  });

  it("says nothing of a payment for another template, and Everything covers them all", async () => {
    await pay(MIA.email, { product: "single", templateSlugs: ["vinyl"] });
    state.user = OTHER;
    expect(await ask([FIRST])).toEqual({ paid: null });
    await pay(MIA.email, { product: "everything" }, SECOND);
    expect(await ask([SECOND, FIRST])).toEqual({ paid: { email: "m•••@example.com", unlocked: true } });
  });

  it("tells a note with photos apart from the whole template", async () => {
    await pay(MIA.email, { product: "photos", templateSlugs: ["the-letter"] });
    state.user = OTHER;
    expect(await ask([FIRST], "the-letter")).toEqual({ paid: { email: "m•••@example.com", unlocked: false } });
  });

  it("passes over the signed-in account's own payment to the one that holds the template", async () => {
    await pay(MIA.email, { product: "single", templateSlugs: ["bouquet"] });
    await pay(OTHER.email, { product: "single", templateSlugs: ["vinyl"] }, SECOND);
    state.user = OTHER;
    expect(await ask([SECOND, FIRST])).toEqual({ paid: { email: "m•••@example.com", unlocked: true } });
  });

  it("knows nothing of a number it never gave out, a payment still open, or a deleted account's", async () => {
    fake.tables.purchases = [
      { id: FIRST, user_id: MIA.id, product: "single", status: "pending", template_slugs: ["bouquet"], amount: 999, currency: "eur" },
      { id: SECOND, user_id: null, product: "single", status: "paid", template_slugs: ["bouquet"], amount: 999, currency: "eur" },
    ];
    fake.tables.template_unlocks = [{ id: "t1", user_id: MIA.id, template_slug: "bouquet", purchase_id: "p-other" }];
    expect(await ask([FIRST, SECOND, "33333333-3333-4333-8333-333333333333"])).toEqual({ paid: null });
  });

  it("answers nothing to anything else, or to too many asks", async () => {
    for (const body of [null, {}, { purchases: [], slug: "bouquet" }, { purchases: ["cs_test_1"], slug: "bouquet" }, { purchases: [FIRST], slug: "not-a-template" }, { purchases: Array.from({ length: PAID_HERE_MAX + 1 }, () => FIRST), slug: "bouquet" }])
      expect((await post(body)).status, JSON.stringify(body)).toBe(400);
    state.limited = true;
    expect((await post({ purchases: [FIRST], slug: "bouquet" })).status).toBe(429);
    state.limited = false;
    state.db = null;
    expect(await ask([FIRST])).toEqual({ paid: null });
  });
});

describe("the address, masked", () => {
  it("keeps the first letter and the part after the @, and never says how long the name is", () => {
    expect(maskEmail("mia.lopez@gmail.com")).toBe("m•••@gmail.com");
    expect(maskEmail("ab@icloud.com")).toBe("a•••@icloud.com");
    expect(maskEmail("ángela@correo.es")).toBe("á•••@correo.es");
  });
  it("gives nothing of a name that is one letter long, or of something that isn't an address", () => {
    expect(maskEmail("m@gmail.com")).toBe("•••@gmail.com");
    expect(maskEmail("not an address")).toBe("•••");
    expect(maskEmail("")).toBe("•••");
  });
});

describe("what this phone keeps of a payment", () => {
  const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
  const storage = () => {
    const kept = new Map<string, string>();
    vi.stubGlobal("window", { localStorage: { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) } });
    return kept;
  };

  it("its number and nothing else, the newest first, once each, the last ten", () => {
    const kept = storage();
    expect(paidHere()).toEqual([]);
    rememberPaidHere(id(1));
    rememberPaidHere(id(2));
    rememberPaidHere(id(1));
    expect(paidHere()).toEqual([id(1), id(2)]);
    expect(kept.get(PAID_HERE_KEY)).toBe(JSON.stringify([id(1), id(2)]));
    for (let n = 3; n < 20; n++) rememberPaidHere(id(n));
    expect(paidHere()).toHaveLength(PAID_HERE_MAX);
    expect(paidHere()[0]).toBe(id(19));
  });

  it("only ever a purchase's number: anything else is neither written nor read back", () => {
    const kept = storage();
    rememberPaidHere("mia.lopez@example.com");
    expect(kept.size).toBe(0);
    for (const raw of ["", "{", "null", '"x"', '{"a":1}', '[1,null,"cs_test_1"]']) {
      kept.set(PAID_HERE_KEY, raw);
      expect(paidHere(), raw).toEqual([]);
    }
  });

  it("nothing, quietly, in a browser that keeps nothing", () => {
    const refuse = () => {
      throw new Error("denied");
    };
    vi.stubGlobal("window", { localStorage: { getItem: refuse, setItem: refuse } });
    expect(() => rememberPaidHere(id(1))).not.toThrow();
    expect(paidHere()).toEqual([]);
  });
});

describe("asking the server", () => {
  const answering = (reply: () => Promise<Response>) => {
    const fetched = vi.fn<typeof fetch>(reply);
    vi.stubGlobal("fetch", fetched);
    return fetched;
  };

  it("sends the numbers and the template, and reads the answer", async () => {
    const paid = { email: "m•••@example.com", unlocked: true };
    const fetched = answering(async () => Response.json({ paid }));
    expect(await askPaidElsewhere([FIRST], "bouquet")).toEqual(paid);
    expect(fetched.mock.calls[0][0]).toBe("/api/checkout/paid-elsewhere");
    expect(JSON.parse(String(fetched.mock.calls[0][1]?.body))).toEqual({ purchases: [FIRST], slug: "bouquet" });
  });

  it("takes every other answer, and none, for nothing to say: the pay panel stays as it is", async () => {
    for (const reply of [
      async () => Response.json({ paid: null }),
      async () => Response.json({ paid: { email: 5 } }),
      async () => Response.json({ error: "rate_limited" }, { status: 429 }),
      async () => new Response("<html>", { status: 500 }),
      async () => new Response("<html>", { status: 200 }),
      async () => {
        throw new TypeError("Failed to fetch");
      },
    ]) {
      answering(reply);
      expect(await askPaidElsewhere([FIRST], "bouquet")).toBeNull();
    }
  });
});

describe("the words and the places", () => {
  const messages = { en: read("messages/en.json"), es: read("messages/es.json") };
  function read(file: string) {
    return JSON.parse(readFileSync(path.join(process.cwd(), file), "utf8")) as { editor: { publishSheet: { elsewhere: Record<"title" | "detail" | "signIn", string> } } };
  }
  const source = (file: string) => readFileSync(path.join(process.cwd(), file), "utf8");

  it("says it in both languages, with the address in it", () => {
    for (const locale of ["en", "es"] as const) {
      const words = messages[locale].editor.publishSheet.elsewhere;
      expect(Object.keys(words).sort()).toEqual(["detail", "signIn", "title"]);
      expect(words.detail).toContain("{email}");
    }
  });

  it("is remembered on the page a payment comes back to", () => {
    expect(source("src/app/[currency]/[locale]/(marketing)/checkout/success/page.tsx")).toMatch(/\{paid && sold \? <RememberPaid purchaseId=\{sold\.purchaseId\} \/> : null\}/);
  });

  // Read from the source: the send screen needs a browser, and tests/unit has none.
  it("only asks whether the gift can come along, and brings it on the tap (publish-lost-draft.test.ts)", () => {
    const [asks, notice] = source("src/components/editor/paid-elsewhere.tsx").split("export function PaidElsewhereNotice");
    expect(asks).toContain("await useEditor.getState().canKeepOnPage()");
    expect(asks).not.toContain(".keepOnPage()");
    expect(notice).toMatch(/const leave = [\s\S]*?\.keepOnPage\(\)[\s\S]*?preventDefault\(\)/);
    expect(notice).toContain("onClick={leave} onAuxClick={leave}");
  });

  it("is said only of a gift that account sends for nothing more, and leads back to that gift, a reply's included", () => {
    const sheet = source("src/components/editor/publish-sheet.tsx");
    // Never by the gift's id, whose draft the other account can't open: the tap takes the gift along to that page.
    expect(sheet).toMatch(/elsewhere && serialized && leftToPay\([^;]*?\) === null \? \([^<]*<PaidElsewhereNotice email=\{elsewhere\.email\} next=\{resumePath\(slug, asReply\)\} \/>/);
    expect(sheet).toContain("const asReply = freeReply ? replyToken : opensAsReply(search.toString());");
  });

  it("is in the privacy policy's list of what the browser keeps", () => {
    const docs = legalDocs(false).privacy;
    const text = (locale: "en" | "es") => docs[locale].sections.flatMap((s) => s.paragraphs).join("\n");
    expect(text("en")).toContain("the reference numbers of payments made in this browser");
    expect(text("en")).toContain("Apart from those reference numbers, none of this is sent to us by itself.");
    expect(text("es")).toContain("los números de referencia de los pagos hechos en este navegador");
    expect(text("es")).toContain("Salvo esos números de referencia, nada de esto se nos envía por sí solo.");
  });
});
