/**
 * A sent gift's password, when its sender changes the gift and publishes it again. Only the password's
 * hash is stored, so the editor can't show it: the box was empty, as if there were none, and publishing
 * took an empty box for "no password". From 6 September to 25 December 2026 one more press of Publish
 * took the password off without a word, and anyone with the link could read the gift.
 *
 * The editor's own store and the server's own actions, against the in-memory database; the password is
 * put on and taken off the way the database's own function does it (migration 0007).
 */
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { RemoteGift } from "@/lib/editor/store";
import type { EditorDraft } from "@/lib/editor/types";
import type { GiftData } from "@/lib/gift/schema";
import { demoData } from "@/templates/bouquet/demo-data";
import { manifest } from "@/templates/bouquet/manifest";
import { demoData as letterDemo } from "@/templates/the-letter/demo-data";
import { manifest as letterManifest } from "@/templates/the-letter/manifest";
import en from "../../messages/en.json";
import es from "../../messages/es.json";
import { FakeDb } from "./helpers/fake-db";

const world = vi.hoisted(() => ({
  user: null as { id: string; email: string; app_metadata: object } | null,
  client: null as unknown,
}));
vi.mock("server-only", () => ({}));
vi.mock("next/server", async (original) => ({ ...(await original<typeof import("next/server")>()), after: () => {} }));
vi.mock("next/cache", () => ({ revalidatePath: () => {}, unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", () => ({ getSupabaseServerClient: async () => world.client, bearerToken: async () => null }));
vi.mock("@/lib/supabase/admin", () => ({ getSupabaseAdminClient: () => world.client }));
vi.mock("@/lib/supabase/configured", () => ({ SUPABASE_CONFIGURED: true }));
vi.mock("@supabase/ssr", () => ({ createBrowserClient: () => ({ auth: { getSession: async () => ({ data: { session: null } }) } }) }));
vi.mock("@/lib/auth/get-user", () => ({ getCurrentUser: async () => world.user }));
vi.mock("@/lib/email/notify", () => ({ notifyPublished: async () => {}, sendGroupSigned: async () => true }));

const { deleteGift, loadGiftForEdit, publishGift } = await import("@/app/actions/gift");
const { useEditor } = await import("@/lib/editor/store");
const { passwordChoice, usesPassword } = await import("@/lib/editor/gift-password");
const { sendGift } = await import("@/lib/editor/send-gift");
const { refusalOf } = await import("@/lib/gift/publish-refusals");

const SENDER = { id: "11111111-1111-4111-8111-111111111111", email: "mia@example.test", app_metadata: {} };
const GIFT = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const SLUG = "bouquet";
const gift: GiftData = { ...demoData.en, recipientName: "Leo", senderName: "Mia", message: "For you.", photos: [], music: undefined };
const blank: GiftData = { ...gift, recipientName: "", senderName: "", message: "" };
const sentRow = (over: Record<string, unknown> = {}) => ({
  id: GIFT,
  short_id: "old234ab",
  user_id: SENDER.id,
  template_slug: SLUG,
  status: "live",
  locale: "en",
  unlock_at: null,
  password_hash: "hash of rose",
  watermark: false,
  published_at: "2026-12-24T20:00:00.000Z",
  created_at: "2026-12-24T19:00:00.000Z",
  data: { ...gift, watermark: false },
  ...over,
});

let fake: FakeDb;
const row = () => fake.rows("gifts").at(-1)!;
/** What somebody who opens the link is asked for: the password that is on, or nothing. */
const password = () => (row().password_hash as string | null)?.replace("hash of ", "") ?? null;
const unlocked = () => ({ id: "u1", user_id: SENDER.id, template_slug: SLUG, purchase_id: null });

const kept = new Map<string, string>();
beforeEach(() => {
  kept.clear();
  vi.stubGlobal("window", { setTimeout: () => 0, clearTimeout: () => {}, location: { search: "" } });
  vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  fake = new FakeDb({ gifts: [sentRow()], template_unlocks: [unlocked()] });
  world.user = SENDER;
  world.client = {
    from: (table: string) => fake.db.from(table as never),
    rpc: async (name: string, args: Record<string, unknown>) => {
      if (name !== "set_gift_password") return fake.rpc(name, args);
      const typed = args.p_password as string | null;
      const mine = fake.rows("gifts").find((r) => r.id === args.p_gift_id && r.user_id === world.user?.id);
      if (!mine) return { data: null, error: { code: "42501", message: "gift not found or not owned" } };
      mine.password_hash = typed?.trim() ? `hash of ${typed}` : null;
      return { data: null, error: null };
    },
    storage: { from: () => ({ list: async () => ({ data: [], error: null }), remove: async () => ({ data: [], error: null }), createSignedUrls: async () => ({ data: [], error: null }) }) },
  };
});
afterEach(() => {
  useEditor.getState().flushLocal();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const editor = () => useEditor.getState();
/** Opened by its id, as the editor's page does it: from My gifts, or at the address a payment comes back to (`back`). */
async function open({ back = false, of = manifest, initial = blank } = {}) {
  const loaded = await loadGiftForEdit(GIFT);
  if (!loaded.ok) throw new Error(loaded.error);
  await editor().init({ slug: of.slug, manifest: of, initial, authed: true, userId: SENDER.id, remote: structuredClone(loaded.data) as RemoteGift, back });
}
/** Publish on the send screen: the gift as it stands in the editor. */
async function publish() {
  const choice = passwordChoice(editor());
  const { schedule, password, removeWatermark } = editor();
  const sent = await sendGift({ removeWatermark, ...choice });
  if (sent.ok) editor().markPublished(sent.data.shortId, sent.data.status, { schedule, password, removeWatermark, choice: choice.password });
  return sent;
}

describe("a sent gift's password, when the gift is published again", () => {
  it("stays on when its sender changes something else", async () => {
    await open();
    editor().patch({ message: "One word put right." });

    expect(await publish()).toMatchObject({ ok: true, data: { status: "live" } });
    expect((row().data as GiftData).message).toBe("One word put right.");
    expect(password()).toBe("rose");
    // And the time after that.
    expect(await publish()).toMatchObject({ ok: true });
    expect(password()).toBe("rose");
  });

  it("is there for its sender to see, though it can't be shown", async () => {
    await open();
    expect(editor()).toMatchObject({ hasPassword: true, passwordOff: false, password: "" });
    fake.tables.gifts = [sentRow({ password_hash: null })];
    await open();
    expect(editor()).toMatchObject({ hasPassword: false, passwordOff: false, password: "" });
  });

  it("is the new one when they type a new one", async () => {
    await open();
    editor().setPassword("marmalade");
    expect(await publish()).toMatchObject({ ok: true });
    expect(password()).toBe("marmalade");
    expect(editor()).toMatchObject({ hasPassword: true, password: "marmalade" });
  });

  it("comes off when they take it off, and only then", async () => {
    await open();
    editor().removePassword();
    // Nothing has happened to the gift yet: that is what Publish is for.
    expect(password()).toBe("rose");
    expect(await publish()).toMatchObject({ ok: true });
    expect(password()).toBe(null);
    expect(editor()).toMatchObject({ hasPassword: false, passwordOff: false });
  });

  it.each([
    ["take it off and change their mind", () => (editor().removePassword(), editor().keepPassword())],
    ["start typing a new one and empty the box again", () => (editor().setPassword("mar"), editor().setPassword(""))],
    ["leave only spaces in the box", () => editor().setPassword("   ")],
    ["take it off, start typing a new one and empty the box again", () => (editor().removePassword(), editor().setPassword("m"), editor().setPassword(""))],
  ])("stays on when they %s", async (_what, change) => {
    await open();
    change();
    expect(await publish()).toMatchObject({ ok: true });
    expect(password()).toBe("rose");
  });

  it("isn't said to be the old one when a new one may have got through before the send broke off", async () => {
    await open();
    editor().setPassword("marmalade");
    fake.failNext("gifts", "update", "connection reset", "XX000");
    expect(await publish()).toMatchObject({ ok: false });
    expect(password()).toBe("marmalade");
    // Emptied, the box can't go back to "it stays on": which of the two that is isn't known here.
    editor().setPassword("");
    expect(editor()).toMatchObject({ hasPassword: true, passwordOff: true });
    expect(await publish()).toMatchObject({ ok: true });
    expect(password()).toBe(null);
  });

  it("isn't taken off by a page that was never told there is one", async () => {
    expect(await publishGift({ giftId: GIFT, data: row().data })).toMatchObject({ ok: true });
    expect(password()).toBe("rose");
    expect(await publishGift({ giftId: GIFT, data: row().data, password: "  " })).toMatchObject({ ok: true });
    expect(password()).toBe("rose");
    expect(await publishGift({ giftId: GIFT, data: row().data, password: null })).toMatchObject({ ok: true });
    expect(password()).toBe(null);
  });
});

describe("a password this device hasn't heard of", () => {
  it("isn't taken off by a letter typed in the box here and deleted again", async () => {
    fake.tables.gifts = [sentRow({ password_hash: null })];
    await open();
    row().password_hash = "hash of rose"; // put on from the laptop meanwhile
    editor().setPassword("r");
    editor().setPassword("");
    expect(await publish()).toMatchObject({ ok: true });
    expect(password()).toBe("rose");
  });
});

describe("a gift that turns out to have no password any more", () => {
  it("doesn't go out without one as if nothing were wrong: its sender is told first", async () => {
    await open();
    // Taken off on another device while this one still says there is one.
    row().password_hash = null;
    editor().patch({ message: "One word put right." });

    const refused = await publish();
    expect(refused).toEqual({ ok: false, error: "password_gone" });
    expect(refusalOf("password_gone", { out: true })).toBe("password");
    // The box is empty from here on, and says no more than that. Another press sends the gift as it is.
    expect(editor()).toMatchObject({ hasPassword: false, passwordOff: false });
    expect(await publish()).toMatchObject({ ok: true });
    expect(password()).toBe(null);
  });

  it("is told the same of a draft that moves to a fresh row: the hash stayed behind with the old one", async () => {
    fake.tables.gifts = [sentRow({ status: "draft" })];
    await open();
    expect(editor()).toMatchObject({ status: "draft", hasPassword: true });
    await deleteGift(GIFT);

    expect(await publish()).toEqual({ ok: false, error: "password_gone" });
    expect(row().status).toBe("draft");
    editor().setPassword("marmalade");
    expect(await publish()).toMatchObject({ ok: true });
    expect(password()).toBe("marmalade");
  });

  it("has a sentence for it in both languages", () => {
    for (const messages of [en, es]) expect(messages.editor.publishSheet.refused).toHaveProperty("password");
  });
});

describe("the password of a gift that isn't out", () => {
  const draft = (over: Record<string, unknown> = {}) => sentRow({ status: "draft", published_at: null, password_hash: null, watermark: true, ...over });

  it("goes on with the first send, and none goes on when none was typed", async () => {
    fake.tables.gifts = [draft()];
    await open();
    expect(await publish()).toMatchObject({ ok: true });
    expect(password()).toBe(null);

    fake.tables.gifts = [draft()];
    await open();
    editor().setPassword("marmalade");
    expect(await publish()).toMatchObject({ ok: true });
    expect(password()).toBe("marmalade");
  });

  it("doesn't come back from a send that was refused half way: an emptied box means none", async () => {
    fake.tables.gifts = [draft()];
    await open();
    editor().setPassword("marmalade");
    // The password goes on just before the gift does, and the line drops in between.
    fake.failNext("gifts", "update", "connection reset", "XX000");
    expect(await publish()).toMatchObject({ ok: false });
    expect(password()).toBe("marmalade");

    editor().setPassword("");
    expect(await publish()).toMatchObject({ ok: true });
    expect(password()).toBe(null);
  });

  it("nor when the tab has loaded again before the box was emptied", async () => {
    fake.tables.gifts = [draft()];
    await open();
    editor().setPassword("marmalade");
    fake.failNext("gifts", "update", "connection reset", "XX000");
    expect(await publish()).toMatchObject({ ok: false });
    editor().saveHere();
    await open({ back: true });
    expect(editor().password).toBe("marmalade");
    editor().setPassword("");
    expect(await publish()).toMatchObject({ ok: true });
    expect(password()).toBe(null);
  });

  it("is still a paid part once the money went back: it is asked for again, or taken off and sent free", async () => {
    // A refund makes the gift a draft again, its password still on (lib/commerce/unlocks.ts relockGifts).
    const letter = { ...letterDemo.en, recipientName: "Leo", senderName: "Mia", message: "For you.", photos: [], music: undefined, watermark: true, freeTier: "note" as const };
    fake.tables.gifts = [draft({ template_slug: letterManifest.slug, password_hash: "hash of rose", published_at: "2026-12-24T20:00:00.000Z", data: letter })];
    fake.tables.template_unlocks = [];
    await open({ of: letterManifest, initial: letter });
    expect(usesPassword(editor())).toBe(true);
    expect(await publish()).toMatchObject({ ok: false, error: "payment_required" });
    expect(password()).toBe("rose");

    editor().removePassword();
    expect(usesPassword(editor())).toBe(false);
    expect(await publish()).toMatchObject({ ok: true });
    expect(password()).toBe(null);
  });
});

describe("back from paying for something more on a sent gift", () => {
  const leaveAndComeBack = async () => {
    editor().saveHere();
    await open({ back: true });
  };

  it("keeps the password that was on", async () => {
    await open();
    editor().patch({ message: "And one photo more." });
    await leaveAndComeBack();
    expect(editor()).toMatchObject({ hasPassword: true, passwordOff: false, data: { message: "And one photo more." } });
    expect(await publish()).toMatchObject({ ok: true });
    expect(password()).toBe("rose");
  });

  it("remembers that its sender took it off, or typed a new one", async () => {
    await open();
    editor().removePassword();
    await leaveAndComeBack();
    expect(editor()).toMatchObject({ hasPassword: true, passwordOff: true });

    editor().setPassword("marmalade");
    await leaveAndComeBack();
    expect(editor()).toMatchObject({ password: "marmalade", passwordOff: false });
    expect(await publish()).toMatchObject({ ok: true });
    expect(password()).toBe("marmalade");
  });

  it("opens a copy this device saved before it knew any of this", async () => {
    await open();
    editor().saveHere();
    const key = `ethos:draft:${SLUG}:${GIFT}`;
    const old = JSON.parse(kept.get(key)!) as EditorDraft;
    delete old.hasPassword;
    delete old.passwordOff;
    kept.set(key, JSON.stringify(old));
    await open({ back: true });
    expect(editor()).toMatchObject({ hasPassword: true, passwordOff: false, password: "" });
    expect(await publish()).toMatchObject({ ok: true });
    expect(password()).toBe("rose");
  });
});

// Read from the source: the editor's own parts need a browser, and tests/unit has none.
describe("the editor", () => {
  const sheet = readFileSync("src/components/editor/publish-sheet.tsx", "utf8");
  const extras = readFileSync("src/components/editor/sections/extras.tsx", "utf8");

  it("sends what passwordChoice says, and prices the gift by the same", () => {
    expect(sheet).toMatch(/const choice = passwordChoice\(state\);/);
    expect(sheet).toMatch(/\.\.\.choice,/);
    expect(sheet).toMatch(/password: usesPassword\(state\),/);
    expect(sheet).toMatch(/state\.markPublished\(result\.data\.shortId, result\.data\.status, \{ schedule, password, removeWatermark: !footer, choice: choice\.password \}\);/);
    expect(sheet).not.toMatch(/state\.password\b/);
  });

  it("takes the password out with everything else that is paid for when a note goes out free", () => {
    expect(sheet).toMatch(/state\.removePassword\(\);/);
    expect(sheet).not.toMatch(/state\.setPassword\(""\)/);
  });

  it("says in the box that there is one, with a way to take it off and a way back", () => {
    for (const key of ["passwordOn", "passwordRemove", "passwordOff", "passwordKeep", "passwordNew"]) {
      expect(extras, key).toContain(`t("${key}")`);
      expect(en.editor.extras, key).toHaveProperty(key);
      expect(es.editor.extras, key).toHaveProperty(key);
      expect(en.editor.extras[key as "password"], key).not.toBe(es.editor.extras[key as "password"]);
    }
  });
});
