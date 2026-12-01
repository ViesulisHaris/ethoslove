import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@react-email/render";
import { ReviewInviteEmail, STARS, reviewInviteSubject, reviewUrl } from "@/emails/review";
import { reviewInvitesOn } from "@/lib/lifecycle/review-flag";
import { LEGAL_DOCS, REVIEW_LEGAL, legalDocs } from "@/content/legal";
import type { ReviewGift, ReviewInviteStore } from "@/lib/lifecycle/review-invite";

/**
 * The request for a review on Trustpilot: the switch, who gets it and when (a pure job over a fake
 * store), the email itself, what the privacy policy says while it is on, and the hourly cron against
 * the real store on the fake database.
 */
type Sent = { to: string; locale: "en" | "es"; onceKey: string };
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
    asked = [] as string[],
    optedOut = (() => false) as (email: string) => boolean,
    claim = (async () => true) as (userId: string, giftId: string) => Promise<boolean>,
    send = async () => true,
    inTime = (() => true) as () => boolean,
  } = {},
) {
  const sent: Sent[] = [];
  const reads = { gifts: 0, told: 0, asked: 0 };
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
    asked: async (ids) => {
      reads.asked += 1;
      return new Set(ids.filter((id) => asked.includes(id)));
    },
    contact: async (userId) => (userId === "nobody" ? null : { email: `${userId}@mail.test`, locale: userId === "es1" ? "es" : "en" }),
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
  it("is on only for the exact value on", () => {
    for (const value of [undefined, "", "ON", "On", " on", "on ", "true", "1", "yes", "all"]) expect(reviewInvitesOn({ REVIEW_INVITE_EMAILS: value }), String(value)).toBe(false);
    expect(reviewInvitesOn({ REVIEW_INVITE_EMAILS: "on" })).toBe(true);
    expect(reviewInvitesOn({})).toBe(false);
  });

  it("off, the job reads nothing and sends nothing", async () => {
    const { result, sent, reads, claims } = run([gift()], { on: false });
    expect(await result).toEqual({ sent: 0, failed: 0, deferred: 0 });
    expect(sent).toEqual([]);
    expect(reads).toEqual({ gifts: 0, told: 0, asked: 0 });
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
  it("sends one email a day after a gift went out, once-only on Resend's side by account", async () => {
    const { result, sent, claims } = run([gift()]);
    expect(await result).toEqual({ sent: 1, failed: 0, deferred: 0 });
    expect(sent).toEqual([{ to: "u1@mail.test", locale: "en", onceKey: "review-invite/u1" }]);
    expect(claims).toEqual([{ userId: "u1", giftId: "g1" }]);
  });

  it("writes to a Spanish account in Spanish", async () => {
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

describe("the email", () => {
  const unsubscribeUrl = "https://ethos.test/api/email/unsubscribe?t=x&l=en";
  const visible = (html: string) => text(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");
  const BANNED = /\b(discount|code|free|reward|win|descuento|código|gratis|premio)\b|if you liked|5-star/i;

  for (const locale of ["en", "es"] as const) {
    it(`renders in ${locale === "en" ? "English" : "Spanish"}, with five star links, the unsubscribe link and nothing Trustpilot forbids`, async () => {
      const html = text(await render(ReviewInviteEmail({ locale, unsubscribeUrl })));
      const stars = [...html.matchAll(/href="(https:\/\/www\.trustpilot\.com\/[^"]*)"/g)].map((m) => m[1]);
      expect(stars).toEqual(["1", "2", "3", "4", "5"].map((n) => `https://www.trustpilot.com/evaluate/tryethos.io?stars=${n}`));
      expect(STARS.map((n) => reviewUrl(n))).toEqual(stars);
      expect(html).toContain(unsubscribeUrl);
      expect(html).toContain(locale === "en" ? "Unsubscribe" : "Darme de baja");
      expect(html).toContain(locale === "en" ? "How did it go?" : "¿Qué tal fue?");
      expect(`${reviewInviteSubject(locale)} ${visible(html)}`).not.toMatch(BANNED);
    });
  }

  it("has its own subject in each language", () => {
    expect(reviewInviteSubject("en")).toBe("How did your gift go?");
    expect(reviewInviteSubject("es")).toBe("¿Qué tal fue tu regalo?");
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
    expect(en).toContain("It is one email for each account, ever");
    expect(en).toContain("until you delete your account");
    expect(en).toContain("We don't give Trustpilot your address: the email only links to Trustpilot's page, and a review you write there is under Trustpilot's own privacy policy.");
    expect(en).toContain("ask you once for a review of Ethos a day after a gift of yours goes out,");
    expect(en).toContain("The request for a review carries the same link.");
    expect(en).toContain("for as long as we send the checkout reminder, the request for a review,");
    const es = flat(on.privacy.es);
    expect(es).toContain("La petición de una reseña: un día después de que salga un regalo tuyo");
    expect(es).toContain("Trustpilot, un sitio de reseñas independiente");
    expect(es).toContain("No damos tu dirección a Trustpilot");
    expect(es).toContain("La petición de una reseña trae el mismo enlace.");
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
  const seed = (over: Record<string, unknown[]> = {}) => ({
    profiles: [{ id: USER, email: "Sam@Mail.test", locale: "es" }],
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
    // Anything but "on" is off.
    process.env.REVIEW_INVITE_EMAILS = "ON";
    expect(await (await call()).json()).toEqual({ ok: true, skipped: "off" });
    expect(state.sent).toEqual([]);
  });

  it("sends nothing before migration 0028, or without email", async () => {
    process.env.REVIEW_INVITE_EMAILS = "on";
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
    process.env.REVIEW_INVITE_EMAILS = "on";
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    // A failed send leaves no row, so the next run tries again.
    const fake = new FakeDb(seed(), NOW);
    state.db = fake.db;
    state.sendOk = false;
    expect(await (await call()).json()).toEqual({ ok: true, sent: 0, failed: 1, deferred: 0 });
    expect(fake.rows("review_invites")).toEqual([]);
    state.sendOk = true;
    expect(await (await call()).json()).toEqual({ ok: true, sent: 1, failed: 0, deferred: 0 });
    expect(state.sent.at(-1)).toEqual({ to: "Sam@Mail.test", locale: "es", onceKey: `review-invite/${USER}` });
    expect(fake.rows("review_invites")).toMatchObject([{ user_id: USER, gift_id: "a1111111-1111-4111-8111-111111111111" }]);
    // The next hour, the same gift is still in the window: nothing more.
    expect(await (await call()).json()).toEqual({ ok: true, sent: 0, failed: 0, deferred: 0 });
    expect(state.sent).toHaveLength(2);
    expect(info).toHaveBeenCalledWith("[cron/review-invites]", JSON.stringify({ sent: 1, failed: 0, deferred: 0 }));
    info.mockRestore();
  });

  it("writes to nobody without a monthly idea row, or with a stopped one", async () => {
    process.env.REVIEW_INVITE_EMAILS = "on";
    for (const ideas of [[], [{ user_id: USER, off_at: iso(NOW - 48 * HOUR) }]]) {
      state.db = new FakeDb(seed({ monthly_ideas: ideas }), NOW).db;
      expect(await (await call()).json()).toEqual({ ok: true, sent: 0, failed: 0, deferred: 0 });
    }
    expect(state.sent).toEqual([]);
  });

  it("answers 500 when a read it decides on fails", async () => {
    process.env.REVIEW_INVITE_EMAILS = "on";
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const fake = new FakeDb(seed(), NOW);
    fake.failNext("monthly_ideas", "select");
    state.db = fake.db;
    expect((await call()).status).toBe(500);
    expect(state.sent).toEqual([]);
    expect(error).toHaveBeenCalledWith("[cron/review-invites] failed", expect.any(String));
    error.mockRestore();
  });
});
