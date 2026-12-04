import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@react-email/render";
import type { ReactElement } from "react";

/**
 * The one email behind the request for a review (lib/email/notify.ts sendReviewInvite): it goes to
 * Trustpilot's address and never to the buyer, carries the buyer in Trustpilot's fields, and isn't
 * sent for an address on the unsubscribe list, a test address, or without Trustpilot's address.
 */
type Message = { to: string; subject: string; react: ReactElement; headers?: Record<string, string>; idempotencyKey?: string };
const state = vi.hoisted(() => ({ db: null as unknown, sent: [] as unknown[], ok: true }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/admin", () => ({ getSupabaseAdminClient: () => state.db }));
vi.mock("@/lib/email/send", () => ({
  isUndeliverable: (to: string) => /@example\.(com|org|net)$/.test(to),
  sendEmail: async (message: unknown) => {
    state.sent.push(message);
    return state.ok ? { ok: true, id: "x" } : { ok: false, error: "refused" };
  },
}));
vi.mock("@/lib/env", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/env")>();
  return {
    ...real,
    get isConfigured() {
      return { ...real.isConfigured, resend: true };
    },
  };
});

const { sendReviewInvite } = await import("@/lib/email/notify");
const { emailKey } = await import("@/lib/lifecycle/links");
const { FakeDb } = await import("./helpers/fake-db");

const AFS = "tryethos.io+abc123@invite.trustpilot.com";
const ask = { to: "sam@mail.test", locale: "es" as const, name: "Sam", referenceId: "p1", onceKey: "review-invite/u1" };
const sent = () => state.sent as Message[];

describe("telling Trustpilot about a buyer", () => {
  beforeEach(() => {
    process.env.VIEWER_HASH_SECRET = "review-notify-secret";
    process.env.TRUSTPILOT_AFS_EMAIL = AFS;
    state.db = new FakeDb({ email_optouts: [] }, Date.now()).db;
    state.sent = [];
    state.ok = true;
  });
  afterEach(() => {
    delete process.env.VIEWER_HASH_SECRET;
    delete process.env.TRUSTPILOT_AFS_EMAIL;
  });

  it("writes to Trustpilot's address alone, with the buyer in its fields and the once-only key", async () => {
    expect(await sendReviewInvite(ask)).toBe(true);
    expect(sent()).toHaveLength(1);
    const message = sent()[0];
    expect(message.to).toBe(AFS);
    expect(message.subject).toBe("Review invitation p1");
    expect(message.idempotencyKey).toBe("review-invite/u1");
    expect(message.headers).toBeUndefined();
    const html = await render(message.react);
    const found = html.match(/<script type="application\/json\+trustpilot">([^]*?)<\/script>/);
    expect(JSON.parse(found![1])).toEqual({ recipientEmail: "sam@mail.test", recipientName: "Sam", referenceId: "p1", locale: "es-ES" });
  });

  it("sends nothing for an address on the unsubscribe list, and says it didn't go", async () => {
    state.db = new FakeDb({ email_optouts: [{ email_sha256: await emailKey("Sam@Mail.test") }] }, Date.now()).db;
    expect(await sendReviewInvite(ask)).toBe(false);
    expect(sent()).toEqual([]);
  });

  it("sends nothing when the list can't be read", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const fake = new FakeDb({ email_optouts: [] }, Date.now());
    fake.failNext("email_optouts", "select");
    state.db = fake.db;
    expect(await sendReviewInvite(ask)).toBe(false);
    expect(sent()).toEqual([]);
    error.mockRestore();
  });

  it("never tells Trustpilot about a test address, and keeps its claim", async () => {
    expect(await sendReviewInvite({ ...ask, to: "sam@example.com" })).toBe(true);
    expect(sent()).toEqual([]);
  });

  it("sends nothing without Trustpilot's address, the database or the secret", async () => {
    process.env.TRUSTPILOT_AFS_EMAIL = "sam@mail.test";
    expect(await sendReviewInvite(ask)).toBe(false);
    process.env.TRUSTPILOT_AFS_EMAIL = AFS;
    const db = state.db;
    state.db = null;
    expect(await sendReviewInvite(ask)).toBe(false);
    state.db = db;
    delete process.env.VIEWER_HASH_SECRET;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    expect(await sendReviewInvite(ask)).toBe(false);
    if (key) process.env.SUPABASE_SERVICE_ROLE_KEY = key;
    expect(sent()).toEqual([]);
  });

  it("says so when the mail service refuses it", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    state.ok = false;
    expect(await sendReviewInvite(ask)).toBe(false);
    expect(sent()).toHaveLength(1);
    error.mockRestore();
  });
});
