import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@react-email/render";
import { ReviewTriggerEmail, reviewSnippet, reviewTriggerSubject, snippetJson } from "@/emails/review";
import { reviewInvitesOn, trustpilotAddress } from "@/lib/lifecycle/review-flag";
import { LEGAL_DOCS, REVIEW_LEGAL, legalDocs } from "@/content/legal";
import type { ReviewGift, ReviewInviteStore } from "@/lib/lifecycle/review-invite";

/**
 * The request for a review on Trustpilot: the switch, who is named and when (a pure job over a fake
 * store), the email that tells Trustpilot, what the privacy policy says while it is on, and the hourly
 * cron against the real store on the fake database.
 */
type Sent = { to: string; locale: "en" | "es"; name: string | null; referenceId: string; onceKey: string };
const AFS = "tryethos.io+abc123@invite.trustpilot.com";
const state = vi.hoisted(() => ({ db: null as unknown, adminCalls: 0, resend: true, sent: [] as Sent[], sendOk: true }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/admin", () => ({
  getSupabaseAdminClient: () => {
    state.adminCalls += 1;
    return state.db;
  },
}));
vi.mock("@/lib/email/notify", () => ({
  sendReviewInvite: async (args: Sent) => {
    state.sent.push(args);
    return state.sendOk;
  },
}));
vi.mock("@/lib/env", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/env")>();
  return {
    ...real,
    get isConfigured() {
      return { ...real.isConfigured, resend: state.resend };
    },
  };
});

const { REVIEW_AFTER_MS, REVIEW_UNTIL_MS, isReviewDue, sendReviewInvites, wentOutAt } = await import("@/lib/lifecycle/review-invite");
const cron = await import("@/app/api/cron/review-invites/route");
const { FakeDb } = await import("./helpers/fake-db");

/** React escapes apostrophes in text; compare against what a reader sees. */
const text = (html: string) => html.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

const NOW = Date.parse("2026-12-01T18:50:00Z");
const HOUR = 3_600_000;
const MIN = 60_000;
/** Published 25 hours ago, live. */
const gift = (over: Partial<ReviewGift> = {}): ReviewGift => ({ id: "g1", userId: "u1", status: "live", publishedAt: NOW - 25 * HOUR, unlockAt: null, ...over });

function run(
  rows: ReviewGift[],
  {
    on = true,
    told = ["u1", "u2", "es1", "nobody"],
    bought = ["u1", "u2", "es1", "nobody"],
    asked = [] as string[],
    optedOut = (() => false) as (email: string) => boolean,
    claim = (async () => true) as (userId: string, giftId: string) => Promise<boolean>,
    send = async () => true,
    inTime = (() => true) as () => boolean,
  } = {},
) {
  const sent: Sent[] = [];
  const reads = { gifts: 0, told: 0, asked: 0, bought: 0 };
  const claims: { userId: string; giftId: string }[] = [];
  const released: string[] = [];
  const store: ReviewInviteStore = {
    gifts: async () => {
      reads.gifts += 1;
      return rows;
    },
    told: async (ids) => {
      reads.told += 1;
      return new Set(ids.filter((id) => told.includes(id)));
    },
    bought: async (ids) => {
      reads.bought += 1;
      return new Map(ids.filter((id) => bought.includes(id)).map((id) => [id, `p-${id}`]));
    },
    asked: async (ids) => {
      reads.asked += 1;
      return new Set(ids.filter((id) => asked.includes(id)));
    },
    contact: async (userId) => (userId === "nobody" ? null : { email: `${userId}@mail.test`, locale: userId === "es1" ? "es" : "en", name: userId === "u2" ? "Sam Lee" : null }),
    optedOut: async (email) => optedOut(email),
    claim: async (userId, giftId) => {
      claims.push({ userId, giftId });
      return claim(userId, giftId);
    },
    release: async (userId) => {
      released.push(userId);
    },
  };
  return {
    sent,
    reads,
    claims,
    released,
    result: sendReviewInvites({
      store,
      on,
      send: async (args) => {
        sent.push(args);
        return send();
      },
      now: NOW,
      inTime,
      pause: async () => {},
    }),
  };
}

describe("the switch", () => {
  it("is on only for the exact value on, with Trustpilot's address set", () => {
    for (const value of [undefined, "", "ON", "On", " on", "on ", "true", "1", "yes", "all"]) expect(reviewInvitesOn({ REVIEW_INVITE_EMAILS: value, TRUSTPILOT_AFS_EMAIL: AFS }), String(value)).toBe(false);
    expect(reviewInvitesOn({ REVIEW_INVITE_EMAILS: "on", TRUSTPILOT_AFS_EMAIL: AFS })).toBe(true);
    expect(reviewInvitesOn({ REVIEW_INVITE_EMAILS: "on" })).toBe(false);
    expect(reviewInvitesOn({ TRUSTPILOT_AFS_EMAIL: AFS })).toBe(false);
    expect(reviewInvitesOn({})).toBe(false);
  });

  it("takes only an address of Trustpilot's own", () => {
    expect(trustpilotAddress({ TRUSTPILOT_AFS_EMAIL: AFS })).toBe(AFS);
    expect(trustpilotAddress({ TRUSTPILOT_AFS_EMAIL: `  ${AFS.toUpperCase()} ` })).toBe(AFS);
    for (const value of [undefined, "", "sam@mail.test", "@invite.trustpilot.com", "a b@invite.trustpilot.com", "a@b@invite.trustpilot.com", "a@invite.trustpilot.com.evil.test", "a@invite.trustpilot.com, sam@mail.test", `${"a".repeat(120)}@invite.trustpilot.com`]) {
      expect(trustpilotAddress({ TRUSTPILOT_AFS_EMAIL: value }), String(value)).toBeNull();
      expect(reviewInvitesOn({ REVIEW_INVITE_EMAILS: "on", TRUSTPILOT_AFS_EMAIL: value }), String(value)).toBe(false);
    }
  });

  it("off, the job reads nothing and sends nothing", async () => {
    const { result, sent, reads, claims } = run([gift()], { on: false });
    expect(await result).toEqual({ sent: 0, failed: 0, deferred: 0 });
    expect(sent).toEqual([]);
    expect(reads).toEqual({ gifts: 0, told: 0, asked: 0, bought: 0 });
    expect(claims).toEqual([]);
  });
});

describe("when a gift is due", () => {
  it("went out when it was published, or when it opens if it was scheduled for later", () => {
    expect(wentOutAt({ publishedAt: 100, unlockAt: null })).toBe(100);
    expect(wentOutAt({ publishedAt: 100, unlockAt: 500 })).toBe(500);
    // An unlock time before the publish (a gift published after its own date) counts from the publish.
    expect(wentOutAt({ publishedAt: 100, unlockAt: 50 })).toBe(100);
    expect(wentOutAt({ publishedAt: null, unlockAt: 500 })).toBeNull();
  });

  it("is due from 24 to 30 hours after it went out, edges included", () => {
    expect(REVIEW_AFTER_MS).toBe(24 * HOUR);
    expect(REVIEW_UNTIL_MS).toBe(30 * HOUR);
    expect(isReviewDue(gift({ publishedAt: NOW - 24 * HOUR + MIN }), NOW)).toBe(false);
    expect(isReviewDue(gift({ publishedAt: NOW - 24 * HOUR }), NOW)).toBe(true);
    expect(isReviewDue(gift({ publishedAt: NOW - 30 * HOUR }), NOW)).toBe(true);
    expect(isReviewDue(gift({ publishedAt: NOW - 30 * HOUR - MIN }), NOW)).toBe(false);
  });

  it("counts a scheduled gift from the day it opens, not the day it was published", () => {
    // Published four days ago, opened 25 hours ago: due.
    expect(isReviewDue(gift({ publishedAt: NOW - 96 * HOUR, unlockAt: NOW - 25 * HOUR }), NOW)).toBe(true);
    // Published 25 hours ago, opens tomorrow: not yet.
    expect(isReviewDue(gift({ publishedAt: NOW - 25 * HOUR, unlockAt: NOW + 20 * HOUR }), NOW)).toBe(false);
  });

  it("is never due for a gift that isn't live any more", () => {
    for (const status of ["draft", "archived", "scheduled"]) expect(isReviewDue(gift({ status }), NOW)).toBe(false);
  });
});

describe("the hourly run", () => {
  it("names a buyer a day after their gift went out, with their purchase, once-only on Resend's side by account", async () => {
    const { result, sent, claims } = run([gift()]);
    expect(await result).toEqual({ sent: 1, failed: 0, deferred: 0 });
    expect(sent).toEqual([{ to: "u1@mail.test", locale: "en", name: null, referenceId: "p-u1", onceKey: "review-invite/u1" }]);
    expect(claims).toEqual([{ userId: "u1", giftId: "g1" }]);
  });

  it("passes on the account's name when it has one", async () => {
    const { result, sent } = run([gift({ userId: "u2" })]);
    expect(await result).toMatchObject({ sent: 1 });
    expect(sent[0]).toMatchObject({ to: "u2@mail.test", name: "Sam Lee", referenceId: "p-u2" });
  });

  it("names nobody who has not paid for something", async () => {
    const { result, sent, claims } = run([gift()], { bought: [] });
    expect(await result).toEqual({ sent: 0, failed: 0, deferred: 0 });
    expect(sent).toEqual([]);
    expect(claims).toEqual([]);
  });

  it("asks for a Spanish account in Spanish", async () => {
    const { result, sent } = run([gift({ userId: "es1" })]);
    expect(await result).toMatchObject({ sent: 1 });
    expect(sent[0].locale).toBe("es");
  });

  it("sends nothing at 23 h 59, or at 30 h 01", async () => {
    const early = run([gift({ publishedAt: NOW - 24 * HOUR + MIN })]);
    expect(await early.result).toEqual({ sent: 0, failed: 0, deferred: 0 });
    const late = run([gift({ publishedAt: NOW - 30 * HOUR - MIN })]);
    expect(await late.result).toEqual({ sent: 0, failed: 0, deferred: 0 });
    expect([...early.sent, ...late.sent]).toEqual([]);
  });

  it("waits for a scheduled gift to open", async () => {
    const waiting = run([gift({ publishedAt: NOW - 25 * HOUR, unlockAt: NOW + HOUR })]);
    expect(await waiting.result).toMatchObject({ sent: 0 });
    const opened = run([gift({ publishedAt: NOW - 80 * HOUR, unlockAt: NOW - 26 * HOUR })]);
    expect(await opened.result).toMatchObject({ sent: 1 });
  });

  it("sends nothing for a gift that isn't live any more", async () => {
    const { result, sent, claims } = run([gift({ status: "draft" }), gift({ id: "g2", userId: "u2", status: "archived" })]);
    expect(await result).toEqual({ sent: 0, failed: 0, deferred: 0 });
    expect(sent).toEqual([]);
    expect(claims).toEqual([]);
  });

  it("sends one email to an account with several gifts in the window: the one that went out first", async () => {
    const { result, sent, claims } = run([gift({ id: "later", publishedAt: NOW - 25 * HOUR }), gift({ id: "first", publishedAt: NOW - 29 * HOUR }), gift({ id: "middle", publishedAt: NOW - 27 * HOUR })]);
    expect(await result).toEqual({ sent: 1, failed: 0, deferred: 0 });
    expect(sent).toHaveLength(1);
    expect(claims).toEqual([{ userId: "u1", giftId: "first" }]);
  });

  it("never asks an account twice", async () => {
    const { result, sent, claims } = run([gift()], { asked: ["u1"] });
    expect(await result).toEqual({ sent: 0, failed: 0, deferred: 0 });
    expect(sent).toEqual([]);
    expect(claims).toEqual([]);
  });

  it("only writes to an account told on the send screen, whose monthly idea row isn't stopped", async () => {
    // The fake store's told() stands for a monthly_ideas row with off_at null: no row and a stopped row read alike.
    const { result, sent } = run([gift()], { told: [] });
    expect(await result).toEqual({ sent: 0, failed: 0, deferred: 0 });
    expect(sent).toEqual([]);
  });

  it("never writes to an address on the unsubscribe list, or to an account without an address", async () => {
    const out = run([gift()], { optedOut: (email) => email === "u1@mail.test" });
    expect(await out.result).toEqual({ sent: 0, failed: 0, deferred: 0 });
    expect(out.claims).toEqual([]);
    const none = run([gift({ userId: "nobody" })]);
    expect(await none.result).toEqual({ sent: 0, failed: 0, deferred: 0 });
    expect(none.claims).toEqual([]);
  });

  it("sends nothing when the claim is someone else's (another run has it)", async () => {
    const { result, sent } = run([gift()], { claim: async () => false });
    expect(await result).toEqual({ sent: 0, failed: 0, deferred: 0 });
    expect(sent).toEqual([]);
  });

  it("counts an email the service refused as failed, and gives the claim back", async () => {
    const { result, released } = run([gift(), gift({ id: "g2", userId: "u2" })], { send: async () => false });
    expect(await result).toEqual({ sent: 0, failed: 2, deferred: 0 });
    expect(released).toEqual(["u1", "u2"]);
  });

  it("keeps a sent email's claim", async () => {
    const { result, released } = run([gift()]);
    expect(await result).toMatchObject({ sent: 1 });
    expect(released).toEqual([]);
  });

  it("out of time, leaves the rest for the next run", async () => {
    let calls = 0;
    const { result, sent } = run([gift(), gift({ id: "g2", userId: "u2" })], { inTime: () => calls++ === 0 });
    expect(await result).toEqual({ sent: 1, failed: 0, deferred: 1 });
    expect(sent.map((s) => s.to)).toEqual(["u1@mail.test"]);
  });
});

describe("the email that tells Trustpilot", () => {
  it("carries the buyer in Trustpilot's own fields, in a script element of Trustpilot's type", async () => {
    const snippet = reviewSnippet({ to: "sam@mail.test", name: "  Sam   Lee ", locale: "en", referenceId: "p1" });
    expect(snippet).toEqual({ recipientEmail: "sam@mail.test", recipientName: "Sam Lee", referenceId: "p1", locale: "en-US" });
    const html = await render(ReviewTriggerEmail({ snippet }));
    const found = html.match(/<script type="application\/json\+trustpilot">([^]*?)<\/script>/);
    expect(found).not.toBeNull();
    expect(JSON.parse(found![1])).toEqual(snippet);
    expect(html.match(/<script/g)).toHaveLength(1);
  });

  it("leaves the name out when the account has none, and sends a Spanish account to Trustpilot's Spanish page", () => {
    expect(reviewSnippet({ to: "a@mail.test", name: null, locale: "es", referenceId: "p2" })).toEqual({ recipientEmail: "a@mail.test", referenceId: "p2", locale: "es-ES" });
    expect(reviewSnippet({ to: "a@mail.test", name: "   ", locale: "en", referenceId: "p2" })).not.toHaveProperty("recipientName");
    expect(reviewSnippet({ to: "a@mail.test", name: "x".repeat(300), locale: "en", referenceId: "p2" }).recipientName).toHaveLength(80);
  });

  it("can't be broken out of by a name, and still reads back as the same name", async () => {
    const name = 'Sam </script><script>alert(1)</script> "Q" \\ Lee';
    const snippet = reviewSnippet({ to: "sam@mail.test", name, locale: "en", referenceId: "p1" });
    const json = snippetJson(snippet);
    expect(json).not.toContain("<");
    expect(JSON.parse(json)).toEqual(snippet);
    const html = await render(ReviewTriggerEmail({ snippet }));
    expect(html.match(/<script/g)).toHaveLength(1);
    expect(html.match(/<\/script>/g)).toHaveLength(1);
  });

  it("says nothing a review may not be asked with, and puts the reference in the subject", async () => {
    const html = await render(ReviewTriggerEmail({ snippet: reviewSnippet({ to: "sam@mail.test", name: null, locale: "en", referenceId: "p1" }) }));
    expect(text(html.replace(/<[^>]+>/g, " "))).not.toMatch(/\b(discount|code|free|reward|win|stars?)\b/i);
    expect(reviewTriggerSubject("p1")).toBe("Review invitation p1");
  });
});

describe("the privacy policy", () => {
  const flat = (doc: { sections: { paragraphs: string[] }[] }) => doc.sections.flatMap((s) => s.paragraphs).join("\n");
  const added = (edit: (typeof REVIEW_LEGAL)["en"][number]) => ("text" in edit ? edit.text : "after" in edit ? edit.after.trim() : edit.replace);

  it("says nothing of it while it is off", () => {
    const off = legalDocs(false, "off", false, { reminder: false, emailMe: false }, false);
    expect(off).toEqual(legalDocs(false));
    for (const locale of ["en", "es"] as const) {
      expect(flat(LEGAL_DOCS.privacy[locale])).not.toContain("Trustpilot");
      expect(flat(LEGAL_DOCS.terms[locale])).not.toContain("Trustpilot");
    }
  });

  it("describes it while it is on, in both languages, and leaves the terms alone", () => {
    const on = legalDocs(false, "off", false, { reminder: false, emailMe: false }, true);
    const en = flat(on.privacy.en);
    expect(en).toContain("The request for a review: a day after a gift of yours goes out");
    expect(en).toContain("Trustpilot, an independent review site");
    expect(en).toContain("It is one request for each account, ever");
    expect(en).toContain("if you have bought something from us, we ask Trustpilot");
    expect(en).toContain("we give Trustpilot your email address, the name on your account if it has one, the language of your account and the reference of your purchase, and nothing from the gift");
    expect(en).toContain("Mailchimp (sending our offer emails); Trustpilot (sending the request for a review);");
    expect(en).toContain("until you delete your account");
    expect(en).toContain("a review you write there is under Trustpilot's own privacy policy.");
    expect(en).not.toContain("We don't give Trustpilot your address");
    expect(en).toContain("ask you once for a review of Ethos a day after a gift of yours goes out,");
    expect(en).toContain("Trustpilot's request for a review has its own unsubscribe link.");
    expect(en).toContain("for as long as we send the checkout reminder, the request for a review,");
    const es = flat(on.privacy.es);
    expect(es).toContain("La petición de una reseña: un día después de que salga un regalo tuyo");
    expect(es).toContain("Trustpilot, un sitio de reseñas independiente");
    expect(es).toContain("damos a Trustpilot tu dirección de correo, el nombre de tu cuenta si lo tiene, el idioma de tu cuenta y la referencia de tu compra, y nada del regalo");
    expect(es).not.toContain("No damos tu dirección a Trustpilot");
    expect(es).toContain("La petición de una reseña de Trustpilot trae su propio enlace para darte de baja.");
    expect(es).toContain("Mailchimp (envío de nuestros correos de ofertas); Trustpilot (envío de la petición de una reseña);");
    expect(es).toContain("mientras enviemos avisos de pagos sin terminar, la petición de una reseña,");
    for (const locale of ["en", "es"] as const) expect(on.terms[locale]).toEqual(LEGAL_DOCS.terms[locale]);
    // The paragraph sits in the list of emails, before the offer emails' one.
    const list = on.privacy.en.sections.find((s) => s.heading.startsWith("1. "))!.paragraphs;
    const at = (start: string) => list.findIndex((p) => p.startsWith(start));
    expect(at("The request for a review: ")).toBeGreaterThan(-1);
    expect(at("The request for a review: ")).toBeLessThan(at("Offer emails: "));
  });

  it("finds its places beside every other switch's changes, and theirs still find theirs", () => {
    for (const group of [false, true])
      for (const idea of ["off", "optin", "buyers", "all"] as const)
        for (const letter of [false, true])
          for (const reminder of [false, true])
            for (const emailMe of [false, true])
              for (const review of [false, true]) {
                const docs = legalDocs(group, idea, letter, { reminder, emailMe }, review);
                for (const locale of ["en", "es"] as const) {
                  const body = flat(docs.privacy[locale]);
                  for (const edit of REVIEW_LEGAL[locale]) expect(body.includes(added(edit)), `${group} ${idea} ${letter} ${reminder} ${emailMe} ${locale}: ${added(edit)}`).toBe(review);
                  // Switched off, the review changes nothing else.
                  if (!review) continue;
                  expect(docs.terms[locale]).toEqual(legalDocs(group, idea, letter, { reminder, emailMe }).terms[locale]);
                }
              }
  });
});

describe("the cron", () => {
  const call = (auth = "Bearer cron-secret") => cron.GET(new NextRequest("https://ethos.test/api/cron/review-invites", { headers: auth ? { authorization: auth } : {} }));
  const iso = (ms: number) => new Date(ms).toISOString();
  const USER = "11111111-1111-4111-8111-111111111111";
  const PAID = "b2222222-2222-4222-8222-222222222222";
  const on = () => {
    process.env.REVIEW_INVITE_EMAILS = "on";
    process.env.TRUSTPILOT_AFS_EMAIL = AFS;
  };
  const seed = (over: Record<string, unknown[]> = {}) => ({
    profiles: [{ id: USER, email: "Sam@Mail.test", locale: "es", name: " Sam " }],
    purchases: [
      { id: "b1111111-1111-4111-8111-111111111111", user_id: USER, status: "paid", created_at: iso(NOW - 900 * HOUR) },
      { id: PAID, user_id: USER, status: "paid", created_at: iso(NOW - 26 * HOUR) },
      { id: "b3333333-3333-4333-8333-333333333333", user_id: USER, status: "refunded", created_at: iso(NOW - 25 * HOUR) },
    ],
    gifts: [{ id: "a1111111-1111-4111-8111-111111111111", user_id: USER, status: "live", published_at: iso(NOW - 25 * HOUR), unlock_at: null }],
    monthly_ideas: [{ user_id: USER, off_at: null }],
    review_invites: [],
    ...over,
  });

  beforeEach(() => {
    process.env.CRON_SECRET = "cron-secret";
    process.env.VIEWER_HASH_SECRET = "review-invite-cron-secret";
    state.adminCalls = 0;
    state.resend = true;
    state.sent = [];
    state.sendOk = true;
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
  });
  afterEach(() => {
    vi.useRealTimers();
    delete process.env.REVIEW_INVITE_EMAILS;
    delete process.env.TRUSTPILOT_AFS_EMAIL;
    delete process.env.CRON_SECRET;
    delete process.env.VIEWER_HASH_SECRET;
  });

  it("is closed without the secret, and off reads nothing", async () => {
    const fake = new FakeDb(seed(), NOW);
    state.db = fake.db;
    expect((await call("")).status).toBe(401);
    expect((await call("Bearer nope")).status).toBe(401);
    delete process.env.CRON_SECRET;
    expect((await call()).status).toBe(401);
    process.env.CRON_SECRET = "cron-secret";
    expect(await (await call()).json()).toEqual({ ok: true, skipped: "off" });
    expect(state.adminCalls).toBe(0);
    expect(fake.calls).toEqual([]);
    // Anything but "on" is off, and so is "on" without Trustpilot's address.
    process.env.TRUSTPILOT_AFS_EMAIL = AFS;
    process.env.REVIEW_INVITE_EMAILS = "ON";
    expect(await (await call()).json()).toEqual({ ok: true, skipped: "off" });
    process.env.REVIEW_INVITE_EMAILS = "on";
    process.env.TRUSTPILOT_AFS_EMAIL = "sam@mail.test";
    expect(await (await call()).json()).toEqual({ ok: true, skipped: "off" });
    expect(state.adminCalls).toBe(0);
    expect(state.sent).toEqual([]);
  });

  it("sends nothing before migration 0028, or without email", async () => {
    on();
    state.db = null;
    expect((await call()).status).toBe(503);
    state.db = new FakeDb(seed(), NOW, { missingTables: ["review_invites"] }).db;
    expect(await (await call()).json()).toEqual({ ok: true, skipped: "no_table" });
    state.db = new FakeDb(seed(), NOW).db;
    state.resend = false;
    expect(await (await call()).json()).toEqual({ ok: true, skipped: "email_not_configured" });
    expect(state.sent).toEqual([]);
  });

  it("sends once per account, and gives the claim back when the email fails", async () => {
    on();
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    // A failed send leaves no row, so the next run tries again.
    const fake = new FakeDb(seed(), NOW);
    state.db = fake.db;
    state.sendOk = false;
    expect(await (await call()).json()).toEqual({ ok: true, sent: 0, failed: 1, deferred: 0 });
    expect(fake.rows("review_invites")).toEqual([]);
    state.sendOk = true;
    expect(await (await call()).json()).toEqual({ ok: true, sent: 1, failed: 0, deferred: 0 });
    // The latest purchase that is still paid is the reference.
    expect(state.sent.at(-1)).toEqual({ to: "Sam@Mail.test", locale: "es", name: "Sam", referenceId: PAID, onceKey: `review-invite/${USER}` });
    expect(fake.rows("review_invites")).toMatchObject([{ user_id: USER, gift_id: "a1111111-1111-4111-8111-111111111111" }]);
    // The next hour, the same gift is still in the window: nothing more.
    expect(await (await call()).json()).toEqual({ ok: true, sent: 0, failed: 0, deferred: 0 });
    expect(state.sent).toHaveLength(2);
    expect(info).toHaveBeenCalledWith("[cron/review-invites]", JSON.stringify({ sent: 1, failed: 0, deferred: 0 }));
    info.mockRestore();
  });

  it("writes to nobody without a monthly idea row, or with a stopped one", async () => {
    on();
    for (const ideas of [[], [{ user_id: USER, off_at: iso(NOW - 48 * HOUR) }]]) {
      state.db = new FakeDb(seed({ monthly_ideas: ideas }), NOW).db;
      expect(await (await call()).json()).toEqual({ ok: true, sent: 0, failed: 0, deferred: 0 });
    }
    expect(state.sent).toEqual([]);
  });

  it("names nobody whose only purchases are unpaid or refunded", async () => {
    on();
    const fake = new FakeDb(seed({ purchases: [{ id: PAID, user_id: USER, status: "refunded", created_at: iso(NOW - 26 * HOUR) }, { id: "b4444444-4444-4444-8444-444444444444", user_id: USER, status: "pending", created_at: iso(NOW - 26 * HOUR) }] }), NOW);
    state.db = fake.db;
    expect(await (await call()).json()).toEqual({ ok: true, sent: 0, failed: 0, deferred: 0 });
    expect(state.sent).toEqual([]);
    expect(fake.rows("review_invites")).toEqual([]);
  });

  it("answers 500 when a read it decides on fails", async () => {
    on();
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const fake = new FakeDb(seed(), NOW);
    fake.failNext("monthly_ideas", "select");
    state.db = fake.db;
    expect((await call()).status).toBe(500);
    fake.failNext("purchases", "select");
    expect((await call()).status).toBe(500);
    expect(state.sent).toEqual([]);
    expect(error).toHaveBeenCalledWith("[cron/review-invites] failed", expect.any(String));
    error.mockRestore();
  });
});
