/**
 * A gift that is out, changed again in the editor, with something in the editor that its recipient's
 * gift doesn't have. Words save themselves into a gift that is out, but not once something in it has to
 * be paid for: a photo or a long letter put in a free Letter after it was sent, and then nothing typed
 * after that is saved either. A phone showed no word of it (the editor's "Couldn't save" is a laptop's).
 * In one day, 24 to 25 Dec 2026, thirteen senders were refused this way, one of them 44 times in seven
 * minutes, and nine never opened the send screen. The date, the password and the footer of a gift that
 * is out count only on Publish, and nothing said that either.
 *
 * The editor's own store and the server's own actions, against the in-memory database.
 */
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import type { RemoteGift } from "@/lib/editor/store";
import type { GiftData } from "@/lib/gift/schema";
import { demoData } from "@/templates/the-letter/demo-data";
import { manifest } from "@/templates/the-letter/manifest";
import en from "../../messages/en.json";
import es from "../../messages/es.json";
import { FakeDb } from "./helpers/fake-db";

const world = vi.hoisted(() => ({ user: null as { id: string; email: string; app_metadata: object } | null, client: null as unknown, offline: false, gate: null as Promise<void> | null }));
vi.mock("server-only", () => ({}));
vi.mock("next/server", async (original) => ({ ...(await original<typeof import("next/server")>()), after: () => {} }));
vi.mock("next/cache", () => ({ revalidatePath: () => {}, unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", () => ({
  getSupabaseServerClient: async () => {
    if (world.offline) throw new TypeError("Failed to fetch");
    await world.gate;
    return world.client;
  },
  bearerToken: async () => null,
}));
vi.mock("@/lib/supabase/admin", () => ({ getSupabaseAdminClient: () => world.client }));
vi.mock("@/lib/supabase/configured", () => ({ SUPABASE_CONFIGURED: true }));
vi.mock("@supabase/ssr", () => ({ createBrowserClient: () => ({ auth: { getSession: async () => ({ data: { session: null } }) } }) }));
vi.mock("@/lib/auth/get-user", () => ({ getCurrentUser: async () => world.user }));
vi.mock("@/lib/email/notify", () => ({ notifyPublished: async () => {}, sendGroupSigned: async () => true }));
vi.mock("@/lib/app/bridge", () => ({ closeInApp: () => undefined }));
vi.mock("@/i18n/navigation", () => ({ Link: ({ href, children, ...rest }: { href: string; children?: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));

const { loadGiftForEdit } = await import("@/app/actions/gift");
const { useEditor } = await import("@/lib/editor/store");
const { hasUnsentChanges, somethingToSend } = await import("@/lib/editor/unsent-changes");
const { passwordChoice } = await import("@/lib/editor/gift-password");
const { sendGift } = await import("@/lib/editor/send-gift");
const { TopBar } = await import("@/components/editor/top-bar");

const SENDER = { id: "11111111-1111-4111-8111-111111111111", email: "mia@example.test", app_metadata: {} };
const GIFT = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const SLUG = manifest.slug;
const letter: GiftData = { ...demoData.en, templateSlug: SLUG, recipientName: "Leo", senderName: "Mia", message: "Happy Christmas.", photos: [], music: undefined, video: undefined, unwrap: undefined, watermark: true, freeTier: "note" };
const LONG = "I love you. ".repeat(60);
const sent = (over: Record<string, unknown> = {}) => ({
  id: GIFT,
  short_id: "old234ab",
  user_id: SENDER.id,
  template_slug: SLUG,
  status: "live",
  locale: "en",
  unlock_at: null,
  timezone: null,
  password_hash: null,
  watermark: true,
  published_at: "2026-12-24T20:00:00.000Z",
  created_at: "2026-12-24T19:00:00.000Z",
  data: letter,
  ...over,
});
const unlocked = { id: "u1", user_id: SENDER.id, template_slug: SLUG, purchase_id: null };

let fake: FakeDb;
const theirs = () => (fake.rows("gifts")[0].data as GiftData).message;
const kept = new Map<string, string>();
beforeEach(() => {
  kept.clear();
  vi.stubGlobal("window", { setTimeout: () => 0, clearTimeout: () => {}, location: { search: "" } });
  vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  fake = new FakeDb({ gifts: [sent()] });
  world.offline = false;
  world.gate = null;
  world.user = SENDER;
  world.client = {
    from: (table: string) => fake.db.from(table as never),
    rpc: async (name: string, args: Record<string, unknown>) => {
      if (name !== "set_gift_password") return fake.rpc(name, args);
      fake.rows("gifts")[0].password_hash = args.p_password ? `hash of ${args.p_password as string}` : null;
      return { data: null, error: null };
    },
    storage: { from: () => ({ list: async () => ({ data: [], error: null }), createSignedUrls: async () => ({ data: [], error: null }) }) },
  };
});
afterEach(() => {
  useEditor.getState().flushLocal();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const editor = () => useEditor.getState();
const unsent = () => hasUnsentChanges(editor());
async function open({ back = false } = {}) {
  const loaded = await loadGiftForEdit(GIFT);
  if (!loaded.ok) throw new Error(loaded.error);
  await editor().init({ slug: SLUG, manifest, initial: letter, authed: true, userId: SENDER.id, remote: structuredClone(loaded.data) as RemoteGift, back });
}
/** What asks the server from here on waits for its turn, until it is called. */
function hold(): () => void {
  let go = () => {};
  world.gate = new Promise((done) => (go = done));
  return () => {
    world.gate = null;
    go();
  };
}
async function publish() {
  const choice = passwordChoice(editor());
  const { schedule, password, removeWatermark } = editor();
  const answer = await sendGift({ removeWatermark, ...choice, schedule: schedule.enabled ? { unlockAt: schedule.unlockAt!, timezone: schedule.timezone } : undefined });
  if (answer.ok) editor().markPublished(answer.data.shortId, answer.data.status, { schedule, password, removeWatermark: !fake.rows("gifts")[0].watermark, choice: choice.password });
  return answer;
}

describe("a change its recipient doesn't have yet", () => {
  it("is known from the first refused save, and stays so while the next ones are on their way", async () => {
    await open();
    expect(unsent()).toBe(false);
    editor().patch({ message: "Happy Christmas, Leo." });
    expect(await editor().syncNow()).toBe(true);
    expect([theirs(), unsent()]).toEqual(["Happy Christmas, Leo.", false]);

    editor().patch({ message: LONG });
    expect(await editor().syncNow()).toBe(false);
    expect([theirs(), unsent()]).toEqual(["Happy Christmas, Leo.", true]);
    editor().patch({ senderName: "Mia x" });
    const saving = editor().syncNow();
    expect([editor().save, unsent()]).toEqual(["saving", true]);
    expect(await saving).toBe(false);
    expect(unsent()).toBe(true);

    // The long part taken out again: saved, like any other change.
    editor().patch({ message: "Happy Christmas, my Leo." });
    expect(await editor().syncNow()).toBe(true);
    expect([theirs(), unsent()]).toEqual(["Happy Christmas, my Leo.", false]);
  });

  it("is one the connection swallowed too, until a save gets through", async () => {
    await open();
    world.offline = true;
    editor().patch({ message: "On the train." });
    expect(await editor().syncNow()).toBe(false);
    expect(unsent()).toBe(true);
    world.offline = false;
    expect(await editor().syncNow()).toBe(true);
    expect([theirs(), unsent()]).toEqual(["On the train.", false]);
  });

  it("is never said of a draft, which nobody has", async () => {
    fake.tables.gifts = [sent({ status: "draft", published_at: null })];
    await open();
    world.offline = true;
    editor().patch({ message: "On the train." });
    editor().setPassword("marmalade");
    editor().setSchedule({ enabled: true, unlockAt: "2027-01-01T00:00:00.000Z" });
    expect(await editor().syncNow()).toBe(false);
    expect(unsent()).toBe(false);
  });

  it("is one that was left on the way to paying for it, until the gift goes out with it", async () => {
    await open();
    editor().patch({ message: LONG });
    expect(await editor().syncNow()).toBe(false);
    editor().saveHere();
    fake.tables.template_unlocks = [unlocked];
    await open({ back: true });
    expect([editor().data.message, theirs(), unsent()]).toEqual([LONG, "Happy Christmas.", true]);
    expect(await publish()).toMatchObject({ ok: true });
    expect([theirs(), unsent()]).toEqual([LONG, false]);
  });

  it("isn't said again when the tab loads again, once a save has got through", async () => {
    await open();
    editor().patch({ message: LONG });
    expect(await editor().syncNow()).toBe(false);
    editor().saveHere();
    fake.tables.template_unlocks = [unlocked];
    await open({ back: true });
    expect(unsent()).toBe(true);
    // Paid for by now, so the next change saves itself, and everything with it.
    editor().patch({ message: `${LONG}Always.` });
    expect(await editor().syncNow()).toBe(true);
    expect(unsent()).toBe(false);
    editor().flushLocal();
    await open({ back: true });
    expect([editor().data.message, theirs(), unsent()]).toEqual([`${LONG}Always.`, `${LONG}Always.`, false]);
  });

  it("is every change its sender makes once they are signed out: it stays on this device", async () => {
    await open();
    editor().setAuth(false, null);
    expect(unsent()).toBe(false);
    editor().patch({ message: "Happy New Year." });
    expect([theirs(), unsent()]).toEqual(["Happy Christmas.", true]);
  });

  it("goes with the gift it was about", async () => {
    await open();
    editor().patch({ message: LONG });
    await editor().syncNow();
    expect(unsent()).toBe(true);
    await open();
    expect(unsent()).toBe(false);
  });
});

describe("the date, the password and the footer of a gift that is out", () => {
  beforeEach(() => {
    fake.tables.template_unlocks = [unlocked];
    fake.tables.gifts = [sent({ watermark: false, password_hash: "hash of rose", unlock_at: "2027-02-14T00:00:00+00:00", timezone: "Europe/Riga", status: "scheduled", data: { ...letter, watermark: false } })];
  });

  it.each([
    ["a new date", () => editor().setSchedule({ unlockAt: "2027-02-14T08:00:00.000Z" }), () => editor().setSchedule({ unlockAt: "2027-02-14T00:00:00.000Z" })],
    ["no date any more", () => editor().setSchedule({ enabled: false }), () => editor().setSchedule({ enabled: true })],
    ["a new password", () => editor().setPassword("marmalade"), () => editor().setPassword("")],
    ["no password any more", () => editor().removePassword(), () => editor().keepPassword()],
  ])("%s isn't in it before Publish, though its words save themselves", async (_what, change, undo) => {
    await open();
    expect(unsent()).toBe(false);
    change();
    expect(await editor().syncNow()).toBe(true);
    expect(unsent()).toBe(true);
    undo();
    expect(unsent()).toBe(false);
    change();
    expect(await publish()).toMatchObject({ ok: true });
    expect(unsent()).toBe(false);
  });

  it("the footer taken off isn't either, until the gift that was free is published as a paid one", async () => {
    fake.tables.gifts = [sent()];
    await open();
    editor().setRemoveWatermark(true);
    expect(unsent()).toBe(true);
    editor().setRemoveWatermark(false);
    expect(unsent()).toBe(false);
    editor().setRemoveWatermark(true);
    expect(await publish()).toMatchObject({ ok: true });
    expect([fake.rows("gifts")[0].watermark, unsent()]).toEqual([false, false]);
  });

  it("the footer put back on a paid gift is nothing to publish: a paid gift never carries it", async () => {
    await open();
    editor().setRemoveWatermark(false);
    expect(unsent()).toBe(false);
    expect(await publish()).toMatchObject({ ok: true });
    expect([fake.rows("gifts")[0].watermark, unsent()]).toEqual([false, false]);
    // Nor is taking off the one it was never sent with.
    editor().setRemoveWatermark(true);
    expect(unsent()).toBe(false);
  });
});

describe("while the gift is going out", () => {
  beforeEach(() => {
    fake.tables.template_unlocks = [unlocked];
    fake.tables.gifts = [sent({ status: "draft", published_at: null })];
  });

  it("the autosave's turn comes after Publish's on the server: it saves into the gift, and nothing is missing", async () => {
    await open();
    editor().patch({ message: "Happy Christmas, Leo." });
    const go = hold();
    const saving = editor().syncNow();
    world.gate = null;
    expect(await publish()).toMatchObject({ ok: true });
    // And what they typed meanwhile goes in with it.
    editor().patch({ message: "Happy Christmas, my Leo." });
    go();
    expect(await saving).toBe(true);
    expect([theirs(), editor().save, unsent()]).toEqual(["Happy Christmas, my Leo.", "saved", false]);
    expect(fake.rows("gifts")).toHaveLength(1);
  });

  it.each([
    ["a password", () => editor().setPassword("marmalade")],
    ["a date", () => editor().setSchedule({ enabled: true, unlockAt: "2027-02-14T00:00:00.000Z" })],
  ])("%s chosen after the press isn't in it, and that is said", async (_what, change) => {
    await open();
    const go = hold();
    const answer = publish();
    change();
    go();
    expect(await answer).toMatchObject({ ok: true, data: { status: "live" } });
    expect(fake.rows("gifts")[0]).toMatchObject({ password_hash: null, unlock_at: null });
    expect(unsent()).toBe(true);
    expect(await publish()).toMatchObject({ ok: true });
    expect(unsent()).toBe(false);
  });

  it("a password taken back after the press is still on it, and that is said", async () => {
    await open();
    editor().setPassword("marmalade");
    const go = hold();
    const answer = publish();
    editor().removePassword();
    go();
    expect(await answer).toMatchObject({ ok: true });
    expect([fake.rows("gifts")[0].password_hash, unsent()]).toEqual(["hash of marmalade", true]);
    expect(await publish()).toMatchObject({ ok: true });
    expect([fake.rows("gifts")[0].password_hash, unsent()]).toEqual([null, false]);
  });
});

/**
 * The send screen went on showing the gift's link for as long as the editor stayed open: once a gift
 * had gone out, a password, a date or a photo added to it could not be sent, whatever they pressed.
 */
describe("Publish pressed again on a gift that went out a moment ago", () => {
  const press = () => somethingToSend(editor());
  beforeEach(async () => {
    fake.tables.gifts = [sent({ status: "draft", published_at: null })];
    await open();
    expect(await publish()).toMatchObject({ ok: true });
  });

  it("shows its link when nothing has changed, or what has changed is in it", async () => {
    expect(press()).toBe(false);
    editor().patch({ message: "Happy Christmas, Leo." });
    expect(await editor().syncNow()).toBe(true);
    expect(press()).toBe(false);
  });

  it.each([
    ["a password", () => editor().setPassword("marmalade")],
    ["a date", () => editor().setSchedule({ enabled: true, unlockAt: "2027-02-14T00:00:00.000Z" })],
    ["no footer", () => editor().setRemoveWatermark(true)],
    ["a word the autosave hasn't reached yet", () => editor().patch({ message: "Happy Christmas, Leo." })],
  ])("sends it again for %s", async (_what, change) => {
    change();
    expect(press()).toBe(true);
  });

  it("sends it again when the last save was refused, or a photo is still on this device", async () => {
    editor().patch({ message: LONG });
    expect(await editor().syncNow()).toBe(false);
    expect(press()).toBe(true);
    editor().patch({ message: "Happy Christmas." });
    expect(await editor().syncNow()).toBe(true);
    expect(press()).toBe(false);
    useEditor.setState({
      data: { ...editor().data, photos: [{ id: "p1", url: "idb:p1", caption: "", position: { x: 50, y: 50 } }] as unknown as GiftData["photos"] },
      assets: { p1: { id: "p1", kind: "photo", local: true, status: "uploading", progress: 0.4 } },
    });
    expect(press()).toBe(true);
  });
});

// Read from the source: the send screen needs a browser, and tests/unit has none.
describe("the send screen", () => {
  const sheet = readFileSync("src/components/editor/publish-sheet.tsx", "utf8");

  it("asks that each time it is opened, before it draws", () => {
    expect(sheet).toMatch(/if \(open !== wasOpen\) \{\s*setWasOpen\(open\);\s*if \(open && published && somethingToSend\(state\)\) setPublished\(null\);\s*\}/);
  });

  it("knows a gift ready it has just used has made the template theirs, so the second send never offers another", () => {
    expect(sheet).toContain("if (result.data.usedGift) setFetchedEntitlement((had) => had && { ...had, unlocked: true, giftsReady: Math.max(0, had.giftsReady - 1) });");
  });

  it("writes down what the gift went out with as it was at the press, and that a paid one has no footer", () => {
    expect(sheet).toMatch(/const \{ schedule, password, removeWatermark \} = state;\s*const result = await sendGift\(/);
    expect(sheet).toContain("const footer = decision?.ok === true && decision.watermark && !result.data.usedGift;");
  });
});

describe("the bar at the top of the editor", () => {
  const bar = (over: Partial<Parameters<typeof TopBar>[0]> = {}, locale: "en" | "es" = "en") =>
    renderToStaticMarkup(
      <NextIntlClientProvider locale={locale} messages={locale === "es" ? es : en} timeZone="UTC">
        <TopBar templateName="The Letter" save="error" view="edit" onView={() => {}} onPublish={() => {}} unsent={false} {...over} />
      </NextIntlClientProvider>,
    );
  const times = (html: string, text: string) => html.split(text.replace(/'/g, "&#x27;")).length - 1;

  it("says so on a phone and on a laptop, in both languages, and names the button to press", () => {
    for (const [locale, messages] of [["en", en], ["es", es]] as const) {
      const said = messages.editor.unsent;
      expect(said).toContain(messages.editor.publish);
      const html = bar({ unsent: true }, locale);
      expect(times(html, said)).toBe(2);
      expect(html).toMatch(/role="status"[^>]*class="[^"]*md:hidden/);
      expect(times(html, messages.editor.saveError)).toBe(0);
      expect(times(bar({}, locale), said)).toBe(0);
    }
    expect(en.editor.unsent).not.toBe(es.editor.unsent);
  });

  it("isn't covered by the tour's button, which floats in that corner of a phone: the button gives way", () => {
    expect(bar({ unsent: true })).toContain('setAttribute("data-bar-note"');
    for (const without of [bar(), bar({ unsent: true, view: "preview" })]) expect(without).not.toContain("data-bar-note");
    const button = readFileSync("src/components/tour/tour-root.tsx", "utf8");
    expect(button).toContain("max-md:[html[data-bar-note]_&]:not-focus:pointer-events-none");
    expect(button).toContain("max-md:[html[data-bar-note]_&]:not-focus:opacity-0");
  });

  it("leaves a phone's full-screen preview alone", () => {
    expect(times(bar({ unsent: true, view: "preview" }), en.editor.unsent)).toBe(1);
  });
});
