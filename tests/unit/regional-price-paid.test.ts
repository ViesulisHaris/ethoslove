import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";
import { FakeDb } from "./helpers/fake-db";

/** After a sale at the regional price, the logs compare its country with the card's (lib/stripe/fulfil.ts). */
const state = vi.hoisted(() => ({ db: null as unknown }));
const retrieve = vi.hoisted(() => vi.fn());
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/admin", () => ({ getSupabaseAdminClient: () => state.db }));
vi.mock("@/lib/stripe/server", () => ({ getStripe: () => ({ paymentIntents: { retrieve } }) }));
vi.mock("@/lib/email/notify", () => ({ notifyReceipt: vi.fn(async () => undefined), notifyWelcome: vi.fn(async () => undefined), sendPassWelcome: vi.fn(async () => true), sendGiftCardEmail: vi.fn(async () => true) }));

const { fulfilCheckoutSession } = await import("@/lib/stripe/fulfil");

const PURCHASE = "11111111-1111-4111-8111-111111111111";
const USER = "22222222-2222-4222-8222-222222222222";
const session = (regional: string | null) =>
  ({
    id: "cs_test_1", mode: "payment", payment_status: "paid", payment_intent: "pi_1", currency: "eur", amount_total: 499,
    metadata: { app: "ethos", purchase_id: PURCHASE, user_id: USER, guest: "0", locale: "en", product: "single", kind: "single", template_slugs: "vinyl", ...(regional ? { regional_price: regional } : {}) },
  }) as unknown as Stripe.Checkout.Session;

describe("a paid sale at the regional price", () => {
  let info: ReturnType<typeof vi.spyOn>;
  let error: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    retrieve.mockReset();
    info = vi.spyOn(console, "info").mockImplementation(() => {});
    error = vi.spyOn(console, "error").mockImplementation(() => {});
    state.db = new FakeDb({
      profiles: [{ id: USER, email: "tom@example.test", locale: "en" }],
      purchases: [{ id: PURCHASE, user_id: USER, product: "single", kind: "single", template_slugs: ["vinyl"], amount: 499, currency: "eur", status: "pending", stripe_payment_intent_id: null }],
      template_unlocks: [],
    }).db;
  });
  afterEach(() => vi.restoreAllMocks());
  const lines = () => info.mock.calls.map((c: unknown[]) => String(c[0])).filter((l: string) => l.startsWith("[regional]"));

  it("says whether the card is from there, once, and grants the gift either way", async () => {
    retrieve.mockResolvedValue({ latest_charge: { refunded: false, disputed: false, payment_method_details: { card: { country: "US" } } } });
    expect((await fulfilCheckoutSession(session("PH"))).ok).toBe(true);
    expect((await fulfilCheckoutSession(session("PH"))).ok).toBe(true);
    expect(lines()).toEqual(["[regional] price=PH card=US other"]);
  });

  it("never holds up the buyer when Stripe doesn't answer", async () => {
    retrieve.mockRejectedValue(new Error("timeout"));
    expect((await fulfilCheckoutSession(session("PH"))).ok).toBe(true);
    expect(lines()).toEqual([]);
    expect(error).toHaveBeenCalled();
  });

  it("says nothing for a sale at the usual price", async () => {
    retrieve.mockResolvedValue({ latest_charge: null });
    expect((await fulfilCheckoutSession(session(null))).ok).toBe(true);
    expect(lines()).toEqual([]);
  });
});
