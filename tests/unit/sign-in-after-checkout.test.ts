import { createServer, type IncomingMessage, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createServerClient } from "@supabase/ssr";
import { AuthApiError, createClient } from "@supabase/supabase-js";
import type Stripe from "stripe";
import { planCheckout, type CheckoutRequest } from "@/lib/commerce/plan";
import { sessionMetadata } from "@/lib/stripe/line-items";

/**
 * A guest who has just paid is signed in from their checkout (signInBrowser in lib/commerce/
 * after-checkout.ts, behind POST /api/checkout/continue): a magic link made and spent at once.
 * Supabase keeps one such link per account, and a newer one replaces it, so two sign-ins that
 * overlap void each other's link. The success page asks twice within a second (in the background as
 * it opens, and again on the way back to the gift), and in the twelve days to 13 Dec 2026 one of the
 * two was refused for 14 of 64 buyers; 5 of them were the request that decides where the buyer goes,
 * and it sent them to the sign-in page. These tests play that overlap against a stand-in that keeps
 * Supabase's rule, and check that nobody is signed in who wasn't before.
 */

const NOW = Date.parse("2026-12-13T12:00:00.000Z");
const PURCHASE = "11111111-1111-4111-8111-111111111111";
const BUYER = "22222222-2222-4222-8222-222222222222";
const SESSION = "cs_test_a1b2c3d4e5f6g7h8i9";
const EMAIL = "buyer@example.com";
const REFUSED = "Email link is invalid or has expired";

/**
 * Supabase Auth's rule for magic links, as its own code has it (CreateOneTimeToken clears the
 * account's token of that kind before writing the new one; a token that isn't the current one is
 * answered 403 otp_expired): one link per account, spent once.
 */
class OneLinkPerAccount {
  private current = new Map<string, string>();
  private made = 0;
  /** Every address a link was made for, in order. */
  links: string[] = [];
  /** Every address a browser was signed in as, in order. */
  signedIn: string[] = [];
  refusals = 0;
  /** Runs once, after a link is made and before it is spent: where another sign-in gets in between. */
  between: (() => Promise<void>) | null = null;
  /** What every verifyOtp answers instead, for a refusal that is not a replaced link. */
  failWith: AuthApiError | null = null;
  linkError = false;

  admin = {
    auth: {
      admin: {
        generateLink: async ({ email }: { type: string; email: string }) => {
          await Promise.resolve();
          if (this.linkError) return { data: { properties: null }, error: new AuthApiError("Database error", 500, "unexpected_failure") };
          const hash = `hash-${++this.made}`;
          this.current.set(email, hash);
          this.links.push(email);
          return { data: { properties: { hashed_token: hash } }, error: null };
        },
      },
    },
  };

  server = {
    auth: {
      verifyOtp: async ({ token_hash }: { token_hash: string; type: string }) => {
        const between = this.between;
        this.between = null;
        if (between) await between();
        await Promise.resolve();
        if (this.failWith) return { data: { user: null, session: null }, error: this.failWith };
        const email = [...this.current].find(([, hash]) => hash === token_hash)?.[0];
        if (!email) {
          this.refusals++;
          return { data: { user: null, session: null }, error: new AuthApiError(REFUSED, 403, "otp_expired") };
        }
        this.current.delete(email);
        this.signedIn.push(email);
        return { data: { user: { email }, session: {} }, error: null };
      },
    },
  };
}

const state = vi.hoisted(() => ({
  auth: null as unknown as { admin: unknown; server: unknown },
  /** A request's own cookie client, when a test plays several browsers' requests at once. */
  serverFor: null as (() => unknown) | null,
  configured: true,
  stripe: null as unknown,
  user: null as { id: string; email: string } | null,
  fulfilled: null as unknown,
  createdBy: null as string | null,
  rateLimited: false,
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/admin", () => ({ getSupabaseAdminClient: () => (state.configured ? state.auth.admin : null) }));
vi.mock("@/lib/supabase/server", () => ({ getSupabaseServerClient: async () => (state.configured ? (state.serverFor?.() ?? state.auth.server) : null) }));
vi.mock("@/lib/stripe/server", () => ({ getStripe: () => state.stripe, stripeProductIds: () => ({}) }));
vi.mock("@/lib/auth/get-user", () => ({ getCurrentUser: async () => state.user }));
vi.mock("@/lib/rate-limit", () => ({ rateLimit: async () => !state.rateLimited }));
vi.mock("@/lib/email/notify", () => ({ notifyReceipt: vi.fn(), notifyWelcome: vi.fn(), sendPassWelcome: vi.fn(), sendGiftCardEmail: vi.fn(), sendMembershipWelcome: vi.fn() }));
vi.mock("@/lib/stripe/fulfil", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/stripe/fulfil")>();
  return {
    ...real,
    fulfilCheckoutSession: vi.fn(async () => state.fulfilled),
    accountCreatedByCheckout: vi.fn(async (_userId: string, sessionId: string) => state.createdBy === sessionId),
  };
});

const { signInBrowser } = await import("@/lib/commerce/after-checkout");
const route = await import("@/app/api/checkout/continue/route");

/** No waiting between tries in these tests; how long it waits is its own test. */
const atOnce = async () => {};

function finished(r: Partial<CheckoutRequest> & Pick<CheckoutRequest, "product"> = { product: "single", templateSlugs: ["bouquet"] }, extra: Partial<Stripe.Checkout.Session> = {}): Stripe.Checkout.Session {
  const plan = planCheckout({ templateSlugs: [], currency: "eur", ...r }, { signedIn: false, ownedForever: [], purchases: [], creatorCode: null, giftCardsOnSale: true });
  if (!plan.ok) throw new Error(plan.error);
  const metadata = sessionMetadata(plan, { purchaseId: PURCHASE, userId: null, email: null, locale: "en", origin: "https://ethos.test", returnTo: "/", automaticTax: false, productIds: {} });
  return {
    id: SESSION,
    object: "checkout.session",
    mode: "payment",
    payment_status: "paid",
    status: "complete",
    amount_total: plan.total,
    currency: plan.currency,
    currency_conversion: null,
    payment_intent: "pi_1",
    customer_details: { email: EMAIL },
    metadata,
    client_reference_id: PURCHASE,
    created: NOW / 1000 - 60,
    ...extra,
  } as unknown as Stripe.Checkout.Session;
}

const stripeWith = (session: Stripe.Checkout.Session) => ({
  checkout: {
    sessions: {
      retrieve: vi.fn(async (id: string) => {
        if (id !== session.id) throw new Error("No such checkout.session");
        return session;
      }),
    },
  },
});

const RETURN_TO = "/create/bouquet?resume=publish";
const LOGIN = { url: `/login?next=${encodeURIComponent(RETURN_TO)}` };
const post = (body: Record<string, unknown> = { sessionId: SESSION, returnTo: RETURN_TO, locale: "en" }) =>
  route.POST(new NextRequest("https://ethos.test/api/checkout/continue", { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json" } }));

let auth: OneLinkPerAccount;
let errors: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  auth = new OneLinkPerAccount();
  state.auth = auth;
  state.serverFor = null;
  state.configured = true;
  state.stripe = stripeWith(finished());
  state.user = null;
  state.fulfilled = { ok: true, userId: BUYER, email: EMAIL, createdUser: true };
  state.createdBy = SESSION;
  state.rateLimited = false;
  errors = vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("signing a guest's browser in from the checkout they just finished", () => {
  it("makes one link and spends it", async () => {
    expect(await signInBrowser(EMAIL, atOnce)).toBe(true);
    expect(auth.links).toEqual([EMAIL]);
    expect(auth.signedIn).toEqual([EMAIL]);
    expect(errors).not.toHaveBeenCalled();
  });

  it("still signs the buyer in when another sign-in for the same account gets in between its link and its use", async () => {
    // The success page's second request: its link replaces this one's before this one is spent.
    auth.between = async () => {
      expect(await signInBrowser(EMAIL, atOnce)).toBe(true);
    };
    expect(await signInBrowser(EMAIL, atOnce)).toBe(true);
    // Supabase did refuse the replaced link once; the buyer never hears of it.
    expect(auth.refusals).toBe(1);
    expect(auth.signedIn).toEqual([EMAIL, EMAIL]);
    expect(errors).not.toHaveBeenCalled();
  });

  it("signs both in when two start in the same moment", async () => {
    expect(await Promise.all([signInBrowser(EMAIL, atOnce), signInBrowser(EMAIL, atOnce)])).toEqual([true, true]);
    expect(auth.signedIn).toEqual([EMAIL, EMAIL]);
  });

  it("signs all of them in when three overlap (the page's two requests and the offer's)", async () => {
    expect(await Promise.all([signInBrowser(EMAIL, atOnce), signInBrowser(EMAIL, atOnce), signInBrowser(EMAIL, atOnce)])).toEqual([true, true, true]);
  });

  it("only ever makes links for the address it was given", async () => {
    auth.between = async () => void (await signInBrowser("someone-else@example.com", atOnce));
    expect(await signInBrowser(EMAIL, atOnce)).toBe(true);
    // Another account's sign-in doesn't touch this one's link: nothing to try again.
    expect(auth.refusals).toBe(0);
    expect(auth.links.filter((email) => email === EMAIL)).toHaveLength(1);
    expect(auth.signedIn.sort()).toEqual([EMAIL, "someone-else@example.com"].sort());
  });

  it("waits a moment before trying again, a little longer each time, so two that collided don't collide again", async () => {
    const waits: number[] = [];
    const overtakenEveryTime = async () => {
      auth.between = overtakenEveryTime;
      await auth.admin.auth.admin.generateLink({ type: "magiclink", email: EMAIL });
    };
    auth.between = overtakenEveryTime;
    expect(await signInBrowser(EMAIL, async (ms) => void waits.push(ms))).toBe(false);
    expect(waits).toHaveLength(2);
    expect(waits[0]).toBeGreaterThanOrEqual(100);
    expect(waits[1]).toBeGreaterThan(waits[0] - 250);
    expect(Math.max(...waits)).toBeLessThanOrEqual(1000);
  });

  it("gives up after three tries when every link is replaced, and says so once", async () => {
    const overtakenEveryTime = async () => {
      auth.between = overtakenEveryTime;
      await auth.admin.auth.admin.generateLink({ type: "magiclink", email: EMAIL });
    };
    auth.between = overtakenEveryTime;
    expect(await signInBrowser(EMAIL, atOnce)).toBe(false);
    expect(auth.refusals).toBe(3);
    expect(auth.signedIn).toEqual([]);
    expect(errors).toHaveBeenCalledTimes(1);
    expect(errors).toHaveBeenCalledWith("[upgrade] sign-in after checkout refused", REFUSED);
  });

  it("doesn't try again for a refusal that isn't a replaced link", async () => {
    for (const refusal of [new AuthApiError("Request rate limit reached", 429, "over_request_rate_limit"), new AuthApiError("User is banned", 403, "user_banned"), new AuthApiError("Database error", 500, "unexpected_failure")]) {
      auth = new OneLinkPerAccount();
      state.auth = auth;
      auth.failWith = refusal;
      expect(await signInBrowser(EMAIL, atOnce)).toBe(false);
      expect(auth.links).toEqual([EMAIL]);
      expect(auth.signedIn).toEqual([]);
    }
    expect(errors).toHaveBeenCalledTimes(3);
  });

  it("signs nobody in when no link can be made, or Supabase isn't set up", async () => {
    auth.linkError = true;
    expect(await signInBrowser(EMAIL, atOnce)).toBe(false);
    state.configured = false;
    expect(await signInBrowser(EMAIL, atOnce)).toBe(false);
    expect(auth.links).toEqual([]);
    expect(auth.signedIn).toEqual([]);
  });
});

describe("POST /api/checkout/continue", () => {
  it("signs a guest in from their fresh checkout and sends them to their gift", async () => {
    const res = await post();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ url: RETURN_TO });
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(auth.signedIn).toEqual([EMAIL]);
  });

  it("sends both of the success page's requests to the gift when they overlap, never one of them to the sign-in page", async () => {
    // As on the live page: the background request and the way back, under a second apart, neither
    // carrying a session yet.
    const answers = await Promise.all([post(), post()]);
    expect(await Promise.all(answers.map((res) => res.json()))).toEqual([{ url: RETURN_TO }, { url: RETURN_TO }]);
    expect(auth.signedIn).toEqual([EMAIL, EMAIL]);
    expect(errors).not.toHaveBeenCalled();
  });

  it("the same when the second one's link lands exactly between the first one's link and its use", async () => {
    let second: Promise<Response> | null = null;
    auth.between = async () => {
      second = post();
      await second;
    };
    const first = await post();
    expect(await first.json()).toEqual({ url: RETURN_TO });
    expect(await (await second!).json()).toEqual({ url: RETURN_TO });
    expect(auth.refusals).toBe(1);
  });

  it("doesn't sign a signed-in buyer in again", async () => {
    state.user = { id: BUYER, email: EMAIL };
    expect(await (await post()).json()).toEqual({ url: RETURN_TO });
    expect(auth.links).toEqual([]);
  });

  describe("still sends to the sign-in page, with no link made for anyone", () => {
    afterEach(() => {
      expect(auth.links).toEqual([]);
      expect(auth.signedIn).toEqual([]);
    });

    it("a checkout older than half an hour", async () => {
      state.stripe = stripeWith(finished(undefined, { created: NOW / 1000 - 31 * 60 }));
      expect(await (await post()).json()).toEqual(LOGIN);
    });

    it("a guest who typed the email of an account this checkout didn't create", async () => {
      state.createdBy = "cs_test_someone_elses_checkout";
      expect(await (await post()).json()).toEqual(LOGIN);
    });

    it("a browser signed in as someone else", async () => {
      state.user = { id: "someone-else", email: "x@example.com" };
      expect(await (await post()).json()).toEqual(LOGIN);
    });

    it("an unpaid, refunded or unfulfilled checkout", async () => {
      state.stripe = stripeWith(finished(undefined, { payment_status: "unpaid" }));
      expect(await (await post()).json()).toEqual(LOGIN);
      state.stripe = stripeWith(finished());
      state.fulfilled = { ok: false, reason: "refunded" };
      expect(await (await post()).json()).toEqual(LOGIN);
      state.fulfilled = { ok: false };
      expect(await (await post()).json()).toEqual(LOGIN);
      state.fulfilled = { ok: true, userId: BUYER, email: null };
      expect(await (await post()).json()).toEqual(LOGIN);
    });

    it("a checkout that already bought every template, or another business's on the shared Stripe account", async () => {
      state.stripe = stripeWith(finished({ product: "everything" }));
      expect(await (await post()).json()).toEqual(LOGIN);
      state.stripe = stripeWith(finished(undefined, { metadata: { guest: "1", product: "single" } }));
      expect(await (await post()).json()).toEqual(LOGIN);
    });

    it("a session Stripe doesn't know, and one that isn't a session id at all", async () => {
      expect(await (await post({ sessionId: "cs_test_doesnotexist12345", returnTo: RETURN_TO })).json()).toEqual(LOGIN);
      expect((await post({ sessionId: "pi_123" })).status).toBe(400);
      expect((await post({ sessionId: SESSION, returnTo: "//evil.example" })).status).toBe(400);
      expect((await post({})).status).toBe(400);
    });

    it("a caller asking too often, or a server without payments", async () => {
      state.rateLimited = true;
      expect((await post()).status).toBe(429);
      state.rateLimited = false;
      state.stripe = null;
      expect(await (await post()).json()).toEqual(LOGIN);
    });
  });

  it("sends to the sign-in page, in the page's language, when Supabase refuses for another reason", async () => {
    auth.failWith = new AuthApiError("Request rate limit reached", 429, "over_request_rate_limit");
    expect(await (await post({ sessionId: SESSION, returnTo: RETURN_TO, locale: "es" })).json()).toEqual({ url: `/es/login?next=${encodeURIComponent(RETURN_TO)}` });
    expect(auth.signedIn).toEqual([]);
  });
});

/**
 * The same overlap through Supabase's own clients (supabase-js for the link, @supabase/ssr for the
 * browser's cookies), against a stand-in for Supabase Auth on 127.0.0.1 that answers as the real one
 * does: so what is tried again is what the real client really reports, and the session really
 * reaches the response's cookies. Nothing here can reach the live project.
 */
describe("through Supabase's own clients", () => {
  type Shape = "current" | "older" | "message only";
  /** How Supabase Auth words a link that isn't the account's current one, in each shape its versions have used. */
  const replaced: Record<Shape, { headers: Record<string, string>; body: Record<string, unknown> }> = {
    current: { headers: { "x-supabase-api-version": "2024-01-01" }, body: { code: "otp_expired", message: REFUSED } },
    older: { headers: {}, body: { code: 403, error_code: "otp_expired", msg: REFUSED } },
    "message only": { headers: {}, body: { code: 403, msg: REFUSED } },
  };
  const jwt = `${Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url")}.${Buffer.from(JSON.stringify({ sub: BUYER, email: EMAIL, role: "authenticated", exp: 4102444800 })).toString("base64url")}.signature`;
  const read = async (req: IncomingMessage) => {
    let text = "";
    for await (const chunk of req) text += chunk;
    return JSON.parse(text || "{}") as Record<string, string>;
  };

  let server: Server;
  let url: string;
  let shape: Shape;
  /** The first link is spent only once this many links have been made: the overlap, in order. */
  let holdUntilLinks: number;
  let links: string[];
  let verifies: number[];
  let jars: Map<string, string>[];
  const current = new Map<string, string>();
  const held: (() => void)[] = [];

  beforeEach(async () => {
    shape = "current";
    holdUntilLinks = 0;
    links = [];
    verifies = [];
    jars = [];
    current.clear();
    held.length = 0;
    server = createServer(async (req, res) => {
      const body = await read(req);
      const send = (status: number, json: unknown, headers: Record<string, string> = {}) => {
        res.writeHead(status, { "content-type": "application/json", ...headers });
        res.end(JSON.stringify(json));
      };
      const user = { id: BUYER, aud: "authenticated", role: "authenticated", email: body.email ?? EMAIL, app_metadata: {}, user_metadata: {}, created_at: new Date(NOW).toISOString() };
      if (req.method === "POST" && req.url?.startsWith("/auth/v1/admin/generate_link")) {
        // Only the service key makes links.
        if (req.headers.authorization !== "Bearer local-test-service-key") return send(401, { code: 401, error_code: "no_authorization", msg: "no" });
        const hash = `hash-${links.length + 1}`;
        current.set(body.email, hash);
        links.push(body.email);
        if (links.length >= holdUntilLinks) held.splice(0).forEach((go) => go());
        return send(200, { ...user, action_link: `${url}/auth/v1/verify?token=${hash}`, email_otp: "123456", hashed_token: hash, redirect_to: "", verification_type: "magiclink" });
      }
      if (req.method === "POST" && req.url?.startsWith("/auth/v1/verify")) {
        if (links.length < holdUntilLinks) await new Promise<void>((go) => held.push(go));
        const email = [...current].find(([, hash]) => hash === body.token_hash)?.[0];
        if (!email) {
          verifies.push(403);
          return send(403, replaced[shape].body, replaced[shape].headers);
        }
        current.delete(email);
        verifies.push(200);
        return send(200, { access_token: jwt, token_type: "bearer", expires_in: 3600, expires_at: 4102444800, refresh_token: `refresh-${verifies.length}`, user: { ...user, email } });
      }
      send(404, { code: 404, msg: "not here" });
    });
    await new Promise<void>((listening) => server.listen(0, "127.0.0.1", listening));
    url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    state.auth = {
      admin: createClient(url, "local-test-service-key", { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }),
      server: null,
    };
    // As lib/supabase/server.ts makes it, with a jar of its own for each request's cookies.
    state.serverFor = () => {
      const jar = new Map<string, string>();
      jars.push(jar);
      return createServerClient(url, "local-test-key", {
        cookies: {
          getAll: () => [...jar].map(([name, value]) => ({ name, value })),
          setAll: (cookies) => cookies.forEach(({ name, value }) => (value ? jar.set(name, value) : jar.delete(name))),
        },
      });
    };
  });
  afterEach(async () => {
    held.splice(0).forEach((go) => go());
    await new Promise((closed) => server.close(closed));
  });

  const session = (jar: Map<string, string>) => [...jar].filter(([name]) => name.startsWith("sb-127-auth-token")).map(([, value]) => value).join("");

  it("one request: one link, and the session in the response's cookies", async () => {
    expect(await (await post()).json()).toEqual({ url: RETURN_TO });
    expect(links).toEqual([EMAIL]);
    expect(verifies).toEqual([200]);
    expect(session(jars[0])).toContain("base64-");
  });

  for (const answered of ["current", "older", "message only"] as const) {
    it(`the page's two requests overlapping: both go to the gift with a session each (Supabase's ${answered} wording of the refusal)`, async () => {
      shape = answered;
      // The first request's link is spent only after the second request has made its own.
      holdUntilLinks = 2;
      const answers = await Promise.all([post(), post()]);
      expect(await Promise.all(answers.map((res) => res.json()))).toEqual([{ url: RETURN_TO }, { url: RETURN_TO }]);
      // Supabase refused the replaced link once, and it was made again: three links, all for the buyer.
      expect(verifies.filter((status) => status === 403)).toHaveLength(1);
      expect(verifies.filter((status) => status === 200)).toHaveLength(2);
      expect(links).toEqual([EMAIL, EMAIL, EMAIL]);
      expect(jars).toHaveLength(2);
      for (const jar of jars) expect(session(jar)).toContain("base64-");
      expect(errors).not.toHaveBeenCalled();
    });
  }

  it("a checkout that may not sign anyone in asks Supabase for nothing, however the requests overlap", async () => {
    state.createdBy = "cs_test_someone_elses_checkout";
    const answers = await Promise.all([post(), post(), post()]);
    expect(await Promise.all(answers.map((res) => res.json()))).toEqual([LOGIN, LOGIN, LOGIN]);
    expect(links).toEqual([]);
    expect(verifies).toEqual([]);
    for (const jar of jars) expect(session(jar)).toBe("");
  });
});
