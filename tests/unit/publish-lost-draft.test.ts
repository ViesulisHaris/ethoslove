/**
 * Publishing a gift whose draft row is gone. A phone keeps its own copy of a gift and the id of the
 * draft row it was last saved to; that row can go meanwhile (deleted in My gifts, tidied away, or
 * made under another account the phone was signed in to). On 24 Dec 2026 a buyer who had paid pressed
 * Publish ten times in 1 h 46 min and read "Publishing failed: not_found" each time, until an edit
 * happened to set off the autosave, which has always moved such a draft to a fresh row. Three more
 * gifts hit the same refusal on 12, 15 and 19 Dec.
 *
 * The editor's own store and the server's own actions, against the in-memory database. Only the
 * upload itself is stood in for: it takes a file into a gift's folder when the signed-in account owns
 * that gift, and refuses it otherwise, as Storage's policy does.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { RemoteGift } from "@/lib/editor/store";
import type { EditorDraft } from "@/lib/editor/types";
import type { GiftData } from "@/lib/gift/schema";
import { demoData } from "@/templates/bouquet/demo-data";
import { manifest } from "@/templates/bouquet/manifest";
import { FakeDb } from "./helpers/fake-db";

const world = vi.hoisted(() => ({
  user: null as { id: string; email: string; app_metadata: object } | null,
  /** No request gets an answer: a server action then throws in the browser, as this does. */
  offline: false,
  client: null as unknown,
  /** May this account write into this gift's folder? */
  owns: (() => false) as (giftId: string) => boolean,
  stored: new Set<string>(),
  /** When a file went up, for the ones sent during the test. */
  putAt: new Map<string, string>(),
  passwords: [] as { p_gift_id: string; p_password: string | null }[],
  /** A slow line: no file is up before this is over. */
  slow: null as Promise<void> | null,
  uploading: 0,
  /** The server's answers, and the reading of this phone's own copies, held back the same way. */
  answering: null as Promise<void> | null,
  reading: null as Promise<void> | null,
  reads: 0,
}));
vi.mock("server-only", () => ({}));
vi.mock("next/server", async (original) => ({ ...(await original<typeof import("next/server")>()), after: () => {} }));
vi.mock("next/cache", () => ({ revalidatePath: () => {}, unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", () => ({ getSupabaseServerClient: async () => world.client, bearerToken: async () => null }));
vi.mock("@/lib/supabase/admin", () => ({ getSupabaseAdminClient: () => world.client }));
vi.mock("@/lib/supabase/configured", () => ({ SUPABASE_CONFIGURED: true }));
// Under the store's own client module, which it imports as it uploads: two photos importing a mocked
// module at the same moment can get the real one (Vitest).
vi.mock("@supabase/ssr", () => ({ createBrowserClient: () => ({ auth: { getSession: async () => ({ data: { session: { access_token: "t" } } }) } }) }));
vi.mock("@/lib/auth/get-user", () => ({
  getCurrentUser: async () => {
    if (world.offline) throw new TypeError("Failed to fetch");
    await world.answering;
    return world.user;
  },
}));
vi.mock("@/lib/email/notify", () => ({ notifyPublished: async () => {}, sendGroupSigned: async () => true }));
vi.mock("@/lib/editor/blob-store", async (original) => {
  const real = await original<typeof import("@/lib/editor/blob-store")>();
  return {
    ...real,
    getBlob: async (id: string) => {
      world.reads += 1;
      await world.reading;
      return real.getBlob(id);
    },
  };
});
vi.mock("@/lib/editor/upload", async (original) => {
  const real = await original<typeof import("@/lib/editor/upload")>();
  return {
    ...real,
    uploadBlob: async ({ url }: { url: string }) => {
      const path = decodeURIComponent(url.split("/storage/v1/object/")[1]);
      if (!world.owns(path.split("/")[1])) throw new real.UploadError("unauthorized");
      world.uploading += 1;
      await world.slow;
      world.stored.add(path);
      world.putAt.set(path, new Date().toISOString());
    },
  };
});

const { deleteGift, loadGiftForEdit, saveDraft } = await import("@/app/actions/gift");
const { deleteBlob, getBlob, putBlob } = await import("@/lib/editor/blob-store");
const { stuckUploads } = await import("@/lib/editor/failed-uploads");
const { goesOutByItself } = await import("@/lib/editor/back-from-paying");
const { opensAsReply } = await import("@/lib/editor/reply-seed");
const { holdsGift, useEditor } = await import("@/lib/editor/store");
const { sendGift } = await import("@/lib/editor/send-gift");
const { resumePath, resumedGift } = await import("@/components/pricing/offers");
const { pruneOpenedGiftStorage } = await import("@/lib/gift/storage-cleanup");
const { giftStoragePaths } = await import("@/lib/gift/storage-paths");

const SLUG = "bouquet";
const BUYER = { id: "11111111-1111-4111-8111-111111111111", email: "mia@example.test", app_metadata: {} };
const OTHER = { id: "22222222-2222-4222-8222-222222222222", email: "other@example.test", app_metadata: {} };
const OLD = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const PHOTOS = ["photo00001", "photo00002"];
const oldFile = (id: string) => `gifts/${OLD}/${id}.webp`;

const photo = (id: string) => ({ id, url: `idb:${id}`, width: 800, height: 600, caption: "", alt: "" });
const gift: GiftData = { ...demoData.en, recipientName: "Leo", senderName: "Mia", photos: PHOTOS.map(photo) };
const draftRow = (over: Record<string, unknown> = {}) => ({
  id: OLD,
  short_id: "old234ab",
  user_id: BUYER.id,
  template_slug: SLUG,
  status: "draft",
  locale: "en",
  unlock_at: null,
  password_hash: null,
  watermark: true,
  published_at: null,
  created_at: "2026-12-24T20:00:00.000Z",
  data: { ...gift, photos: PHOTOS.map((id) => ({ ...photo(id), url: oldFile(id) })) },
  ...over,
});

let fake: FakeDb;
const rows = () => fake.rows("gifts");
const photosOf = (row: Record<string, unknown>) => (row.data as GiftData).photos.map((p) => p.url);

const kept = new Map<string, string>();
/** The store's debounced saves, run only when a test asks, so none lands in another one. */
const waiting = new Map<number, () => void>();
let timer = 0;
/** The two seconds after which the editor saves by itself. */
const letTheEditorSave = () => {
  const due = [...waiting.values()];
  waiting.clear();
  for (const run of due) run();
};
beforeEach(async () => {
  kept.clear();
  waiting.clear();
  vi.stubGlobal("window", { setTimeout: (run: () => void) => (waiting.set(++timer, run), timer), clearTimeout: (id: number) => void waiting.delete(id), location: { search: "" } });
  vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) });
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:9");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "x");
  vi.spyOn(console, "warn").mockImplementation(() => {});

  fake = new FakeDb({
    gifts: [draftRow()],
    template_unlocks: [{ id: "u1", user_id: BUYER.id, template_slug: SLUG, purchase_id: null }],
  });
  world.user = BUYER;
  world.offline = false;
  world.owns = (giftId) => rows().some((row) => row.id === giftId && row.user_id === world.user?.id);
  world.stored = new Set(PHOTOS.map(oldFile));
  world.putAt.clear();
  world.passwords = [];
  world.slow = null;
  world.uploading = 0;
  world.answering = null;
  world.reading = null;
  world.reads = 0;
  world.client = {
    from: (table: string) => fake.db.from(table as never),
    rpc: async (name: string, args: Record<string, unknown>) => {
      if (name !== "set_gift_password") return fake.rpc(name, args);
      world.passwords.push(args as (typeof world.passwords)[number]);
      return { data: null, error: null };
    },
    storage: {
      from: (bucket: string) => ({
        list: async (folder: string) => ({ data: [...world.stored].filter((path) => path.startsWith(`${bucket}/${folder}/`)).map((path) => ({ name: path.split("/").pop(), id: path, created_at: world.putAt.get(path) })), error: null }),
        remove: async (keys: string[]) => (keys.forEach((key) => world.stored.delete(`${bucket}/${key}`)), { data: [], error: null }),
        // A file that isn't there gets no address, and the others get theirs.
        createSignedUrls: async (keys: string[]) => ({ data: keys.map((key) => ({ path: key, signedUrl: world.stored.has(`${bucket}/${key}`) ? `https://files.example/${key}?token=1` : null })), error: null }),
      }),
    },
  };
  for (const id of PHOTOS) await putBlob(id, new Blob([id], { type: "image/webp" }));
});
afterEach(async () => {
  // The store outlives a test, and writes a local save still waiting when the next editor opens.
  useEditor.getState().flushLocal();
  vi.useRealTimers();
  for (const id of [...PHOTOS, ...Object.values(FILES)]) await deleteBlob(id);
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

/**
 * The editor opened on this phone's own copy of the gift: both photos picked here, and `sent` ones
 * already in the old row's folder.
 */
async function openOnThisPhone({ sent = PHOTOS } = {}) {
  const draft: EditorDraft = {
    version: 1,
    slug: SLUG,
    data: gift,
    giftId: OLD,
    shortId: "old234ab",
    status: "draft",
    schedule: { enabled: false, timezone: "UTC" },
    password: "",
    removeWatermark: false,
    updatedAt: Date.now(),
    uploaded: Object.fromEntries(sent.map((id) => [id, oldFile(id)])),
  };
  kept.set(`ethos:draft:${SLUG}`, JSON.stringify(draft));
  await useEditor.getState().init({ slug: SLUG, manifest, initial: { ...gift, photos: [] }, authed: true, userId: world.user!.id });
  expect(useEditor.getState()).toMatchObject({ giftId: OLD, status: "draft" });
}

/** The same gift opened from My gifts, by the account its row is on, this phone's own copy of it included. */
async function openFromMyGifts() {
  fake.tables.gifts = [draftRow({ user_id: OTHER.id })];
  world.user = OTHER;
  const copy: EditorDraft = { version: 1, slug: SLUG, data: gift, giftId: OLD, shortId: "old234ab", status: "draft", schedule: { enabled: false, timezone: "UTC" }, password: "", removeWatermark: false, updatedAt: Date.now(), uploaded: Object.fromEntries(PHOTOS.map((id) => [id, oldFile(id)])) };
  kept.set(`ethos:draft:${SLUG}:${OLD}`, JSON.stringify(copy));
  const remote = { id: OLD, shortId: "old234ab", status: "draft" as const, data: rows()[0].data as GiftData, unlockAt: null, timezone: null, hasPassword: false };
  await useEditor.getState().init({ slug: SLUG, manifest, initial: { ...gift, photos: [] }, authed: true, userId: OTHER.id, remote });
}

/** A gift with nothing in it yet. */
const blank: GiftData = { ...gift, recipientName: "", senderName: "", message: "", photos: [], music: undefined };

/** A gift's row opened from My gifts, by the account it is on. This phone may hold its files or not. */
async function openRow(row: Record<string, unknown>) {
  const remote = { id: row.id as string, shortId: row.short_id as string, status: "draft" as const, data: structuredClone(row.data) as GiftData, unlockAt: null, timezone: null, hasPassword: false };
  world.user = [BUYER, OTHER].find((user) => user.id === row.user_id)!;
  await useEditor.getState().init({ slug: SLUG, manifest, initial: blank, authed: true, userId: world.user.id, remote });
}

/** Signed in as the account that paid, at the address the send screen's "Sign in with that email" leads to. */
async function signInAsBuyer(next = resumePath(SLUG)) {
  world.user = BUYER;
  const { search } = new URL(next, "https://tryethos.io");
  await useEditor.getState().init({ slug: SLUG, manifest, initial: blank, authed: true, userId: BUYER.id, reply: opensAsReply(search) });
}

/** A gift opened by its id, as the editor's page does it: from My gifts, or at the address a payment comes back to (`back`). */
async function openById(id: string, { back = false } = {}) {
  const loaded = await loadGiftForEdit(id);
  if (!loaded.ok) throw new Error(loaded.error);
  const remote = structuredClone(loaded.data) as RemoteGift;
  await useEditor.getState().init({ slug: SLUG, manifest, initial: blank, authed: true, userId: world.user!.id, remote, back });
}

/** Back in the same account at the address a payment leads to: the gift it names, or the one on the template's page. */
async function comeBackFromPaying() {
  useEditor.getState().flushLocal();
  const { gift: id } = resumedGift(resumePath(SLUG, undefined, useEditor.getState().comesBackBy()))!;
  if (id) return openById(id, { back: true });
  await useEditor.getState().init({ slug: SLUG, manifest, initial: blank, authed: true, userId: world.user!.id, back: true });
}

/** A photo just picked on this phone, as the picker leaves it: shown, and not sent anywhere yet. */
async function pickPhoto(id: string) {
  const blob = new Blob([id], { type: "image/webp" });
  await putBlob(id, blob);
  const { data, assets, patch } = useEditor.getState();
  const objectUrl = URL.createObjectURL(blob);
  useEditor.setState({ assets: { ...assets, [id]: { id, kind: "photo", local: true, objectUrl, status: "local", progress: 0 } } });
  patch({ photos: [...data.photos, { ...photo(id), url: objectUrl }] });
}

/** A clip just picked on this phone, and the still frame taken from it. */
async function pickClip(id: string) {
  const picked = { [id]: new Blob([id], { type: "video/mp4" }), [`${id}p`]: new Blob([`${id}p`], { type: "image/webp" }) };
  const urls: Record<string, string> = {};
  for (const [key, blob] of Object.entries(picked)) {
    await putBlob(key, blob);
    urls[key] = URL.createObjectURL(blob);
    useEditor.setState((s) => ({ assets: { ...s.assets, [key]: { id: key, kind: key === id ? "video" : "photo", local: true, objectUrl: urls[key], status: "local", progress: 0 } } }));
  }
  useEditor.getState().patch({ video: { url: urls[id], poster: urls[`${id}p`] } });
}

/** Another gift for someone else on the template's own page, never saved to an account: this phone has the only copy. */
function anotherGiftOnThePage() {
  const draft: EditorDraft = { version: 1, slug: SLUG, data: { ...gift, recipientName: "Grandma", photos: [] }, giftId: null, shortId: null, status: "draft", schedule: { enabled: false, timezone: "UTC" }, password: "", removeWatermark: false, updatedAt: Date.now() };
  kept.set(`ethos:draft:${SLUG}`, JSON.stringify(draft));
  return kept.get(`ethos:draft:${SLUG}`);
}

/** Every kind of file a gift can carry, in the old row's folder, and this phone's own copy of each. */
const FILES = { song: "song000001", clip: "clip000001", frame: "clip000001p", voice: "voice00001" };
const withEveryFile = (folder = OLD): GiftData => ({
  ...gift,
  photos: PHOTOS.map((id) => ({ ...photo(id), url: `gifts/${folder}/${id}.webp` })),
  music: { source: "upload", url: `gifts/${folder}/${FILES.song}.mp3`, trackId: FILES.song, title: "Our song", startAt: 0 },
  video: { url: `gifts/${folder}/${FILES.clip}.mp4`, poster: `gifts/${folder}/${FILES.frame}.webp` },
  voiceNote: { url: `gifts/${folder}/${FILES.voice}.webm`, duration: 4 },
});
const TYPES = { [FILES.song]: "audio/mpeg", [FILES.clip]: "video/mp4", [FILES.frame]: "image/webp", [FILES.voice]: "audio/webm" };
async function onThisPhone() {
  for (const [id, type] of Object.entries(TYPES)) await putBlob(id, new Blob([id], { type }));
}
const stuck = () => stuckUploads(useEditor.getState().data, useEditor.getState().assets);

describe("signing in to the account that paid, from a gift opened in My gifts", () => {
  it("brings the gift along as it is on the screen, and it goes out from there", async () => {
    await openFromMyGifts();
    expect(await useEditor.getState().canKeepOnPage()).toBe(true);
    expect(useEditor.getState().keepOnPage()).toBe(true);
    // Whatever is changed after that comes too.
    useEditor.getState().patch({ message: "Every Sunday, for good." });

    await signInAsBuyer();
    expect(useEditor.getState().data).toMatchObject({ recipientName: "Leo", message: "Every Sunday, for good." });
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true, data: { status: "live" } });
    expect(rows().map((row) => [row.user_id, row.status])).toEqual([[OTHER.id, "draft"], [BUYER.id, "live"]]);
    expect(rows()[1].data).toMatchObject({ message: "Every Sunday, for good." });
    expect(photosOf(rows()[1])).toEqual(PHOTOS.map((id) => `gifts/${rows()[1].id}/${id}.webp`));
  });

  it("never takes the place of another gift this phone has on that page", async () => {
    await openOnThisPhone();
    useEditor.setState({ giftId: null });
    useEditor.getState().patch({ recipientName: "Somebody else" });
    useEditor.getState().flushLocal();
    const another = kept.get(`ethos:draft:${SLUG}`);

    await openFromMyGifts();
    expect(await useEditor.getState().canKeepOnPage()).toBe(false);
    expect(useEditor.getState().keepOnPage()).toBe(false);
    useEditor.getState().patch({ message: "Not for that page." });
    useEditor.getState().flushLocal();
    expect(kept.get(`ethos:draft:${SLUG}`)).toBe(another);
  });

  it("nor of one started there, in another tab, after the send screen had asked", async () => {
    await openFromMyGifts();
    expect(await useEditor.getState().canKeepOnPage()).toBe(true);
    const another = anotherGiftOnThePage();
    expect(useEditor.getState().keepOnPage()).toBe(false);
    useEditor.getState().flushLocal();
    expect(kept.get(`ethos:draft:${SLUG}`)).toBe(another);
  });

  it("nor of one never saved to an account, when this one's own draft is gone and no new one could be made", async () => {
    await openFromMyGifts();
    const another = anotherGiftOnThePage();
    fake.tables.gifts = [];
    fake.failNext("gifts", "insert");
    expect(await useEditor.getState().syncNow()).toBe(false);
    expect(useEditor.getState().giftId).toBeNull();

    // Neither has a row now, which does not make them the same gift.
    expect(await useEditor.getState().canKeepOnPage()).toBe(false);
    expect(useEditor.getState().keepOnPage()).toBe(false);
    useEditor.getState().flushLocal();
    expect(kept.get(`ethos:draft:${SLUG}`)).toBe(another);
  });

  it("still comes along when its own draft is gone and no new one could be made: it is on that page by then", async () => {
    await openFromMyGifts();
    fake.tables.gifts = [];
    fake.failNext("gifts", "insert");
    expect(await useEditor.getState().syncNow()).toBe(false);
    expect(useEditor.getState().giftId).toBeNull();
    // The copy this phone keeps, written a third of a second later.
    useEditor.getState().flushLocal();
    expect(JSON.parse(kept.get(`ethos:draft:${SLUG}`)!)).toMatchObject({ giftId: null, data: { recipientName: "Leo" } });
    expect(await useEditor.getState().canKeepOnPage()).toBe(true);
    expect(useEditor.getState().keepOnPage()).toBe(true);

    await signInAsBuyer();
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true });
    expect(rows().map((row) => [row.user_id, row.status, (row.data as GiftData).recipientName])).toEqual([[BUYER.id, "live", "Leo"]]);
  });

  it("moves nothing until they go to sign in: a new gift on the template's page still starts empty", async () => {
    await openFromMyGifts();
    expect(await useEditor.getState().canKeepOnPage()).toBe(true);
    useEditor.getState().patch({ message: "Still only Leo's." });
    useEditor.getState().flushLocal();
    expect(kept.has(`ethos:draft:${SLUG}`)).toBe(false);

    // "Make this gift" for somebody else, later, as the same account.
    await useEditor.getState().init({ slug: SLUG, manifest, initial: blank, authed: true, userId: OTHER.id });
    expect(useEditor.getState()).toMatchObject({ giftId: null, data: { recipientName: "" } });
  });

  it("has nothing to do for a gift that is on its own page already, a reply's included", async () => {
    await openOnThisPhone();
    const before = [...kept.keys()].sort();
    expect(await useEditor.getState().canKeepOnPage()).toBe(true);
    expect(useEditor.getState().keepOnPage()).toBe(true);
    await useEditor.getState().init({ slug: SLUG, manifest, initial: gift, authed: true, userId: BUYER.id, reply: true });
    expect(await useEditor.getState().canKeepOnPage()).toBe(true);
    expect(useEditor.getState().keepOnPage()).toBe(true);
    expect([...kept.keys()].sort()).toEqual(before);
  });

  it("brings a reply back as the reply, never as another gift waiting on the template's page", async () => {
    const another = anotherGiftOnThePage();
    fake.tables.gifts = [];
    world.user = OTHER;
    await useEditor.getState().init({ slug: SLUG, manifest, initial: blank, authed: true, userId: OTHER.id, reply: true });
    useEditor.getState().patch({ recipientName: "Leo", senderName: "Mia", message: "Thank you for yours.", photos: gift.photos });
    useEditor.getState().flushLocal();
    expect(useEditor.getState().keepOnPage()).toBe(true);

    await signInAsBuyer(resumePath(SLUG, true));
    expect(useEditor.getState().data).toMatchObject({ recipientName: "Leo", message: "Thank you for yours." });
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true });
    expect(rows().map((row) => [row.user_id, row.status, (row.data as GiftData).recipientName])).toEqual([[BUYER.id, "live", "Leo"]]);
    expect(kept.get(`ethos:draft:${SLUG}`)).toBe(another);
  });

  it.each([
    ["in the gift's own folder", OLD],
    // A gift copied in My gifts: its files are the first one's.
    ["in the folder of the gift it was copied from", "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"],
  ])("sends again every file this phone holds, a recorded message included (%s)", async (_where, folder) => {
    await onThisPhone();
    fake.tables.gifts = [draftRow({ user_id: OTHER.id, data: withEveryFile(folder) }), ...(folder === OLD ? [] : [draftRow({ id: folder, short_id: "src234ab", user_id: OTHER.id, status: "live", data: withEveryFile(folder) })])];
    await openRow(rows()[0]);
    expect(await useEditor.getState().canKeepOnPage()).toBe(true);
    expect(useEditor.getState().keepOnPage()).toBe(true);

    await signInAsBuyer();
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true });
    const mine = rows().find((row) => row.user_id === BUYER.id)!;
    const at = (id: string, ext: string) => `gifts/${mine.id}/${id}.${ext}`;
    expect(mine.status).toBe("live");
    expect(photosOf(mine)).toEqual(PHOTOS.map((id) => at(id, "webp")));
    expect(mine.data).toMatchObject({ music: { url: at(FILES.song, "mp3") }, video: { url: at(FILES.clip, "mp4"), poster: at(FILES.frame, "webp") }, voiceNote: { url: at(FILES.voice, "webm"), duration: 4 } });
  });
});

/**
 * Paying takes the sender to Stripe and back, and the page is loaded again. Until 25 Dec 2026 the way
 * back named only the template, so a gift opened in My gifts or from an email was left behind there:
 * the template's own page opened, empty, or with another gift that then went out by itself.
 */
describe("coming back from paying", () => {
  const covered = () => fake.tables.template_unlocks.push({ id: "u2", user_id: OTHER.id, template_slug: SLUG, purchase_id: null });

  it("opens the gift from My gifts again, with its last words, and leaves another gift on the template's page alone", async () => {
    await openFromMyGifts();
    const grandmas = anotherGiftOnThePage();
    useEditor.getState().patch({ message: "Changed just before paying." });
    covered();

    await comeBackFromPaying();
    expect(useEditor.getState()).toMatchObject({ giftId: OLD, data: { recipientName: "Leo", message: "Changed just before paying." } });
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true, giftId: OLD });
    expect(rows().map((row) => [row.id, row.status, (row.data as GiftData).message])).toEqual([[OLD, "live", "Changed just before paying."]]);
    expect(kept.get(`ethos:draft:${SLUG}`)).toBe(grandmas);
  });

  it("sends it as it was paid for: on its date, with its password and without the footer", async () => {
    await openFromMyGifts();
    const schedule = { enabled: true, unlockAt: new Date(Date.now() + 86_400_000).toISOString(), timezone: "Europe/Riga" };
    useEditor.getState().setSchedule(schedule);
    useEditor.getState().setPassword("marmalade");
    useEditor.getState().setRemoveWatermark(true);
    // The account's copy of a draft holds none of the three.
    expect(await useEditor.getState().syncNow()).toBe(true);
    covered();

    await comeBackFromPaying();
    expect(useEditor.getState()).toMatchObject({ schedule, password: "marmalade", removeWatermark: true, keptHere: true });
  });

  it("brings back a photo that was still on its way up when they left, and sends it", async () => {
    const third = "photo00003";
    await openFromMyGifts();
    let up!: () => void;
    world.slow = new Promise<void>((done) => (up = done));
    await pickPhoto(third);
    // Leaving the page drops the upload: what is saved to the account names a file that never came.
    void useEditor.getState().uploadPending();
    expect(await useEditor.getState().syncNow()).toBe(true);
    expect(photosOf(rows()[0])).toEqual([...PHOTOS.map(oldFile), `idb:${third}`]);
    world.slow = null;
    covered();

    await comeBackFromPaying();
    await vi.waitFor(() => expect(stuck()).toEqual([]));
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true });
    expect(photosOf(rows()[0])).toEqual([...PHOTOS, third].map(oldFile));
    up();
    await deleteBlob(third);
  });

  it("names a photo that never went up and is gone from this phone, instead of sending the gift without it", async () => {
    await openFromMyGifts();
    await pickPhoto("photo00004");
    covered();
    useEditor.getState().flushLocal();
    await deleteBlob("photo00004");

    await comeBackFromPaying();
    expect(stuck()).toEqual([{ group: "photos", count: 1, title: undefined, reason: "missing", retryable: false }]);
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: false });
    expect(rows()[0].status).toBe("draft");
  });

  it("shows the files this phone has no copy of, and saves them where they are", async () => {
    for (const id of PHOTOS) await deleteBlob(id);
    fake.tables.gifts = [draftRow({ data: withEveryFile() })];
    for (const path of giftStoragePaths(withEveryFile())) world.stored.add(path);
    await openRow(rows()[0]);
    useEditor.getState().patch({ message: "From the laptop." });

    await comeBackFromPaying();
    const { data, serializedForServer } = useEditor.getState();
    expect(data.message).toBe("From the laptop.");
    for (const url of [...data.photos.map((p) => p.url), data.music?.url, data.video?.url, data.video?.poster]) expect(url).toMatch(/^https:\/\/files\.example\/.+\?token=1$/);
    const { photos, music, video, voiceNote } = withEveryFile();
    expect(serializedForServer()).toMatchObject({ photos: photos.map(({ url }) => ({ url })), music: { url: music!.url }, video, voiceNote });
  });

  it("saves a clip and its still frame where they went up, when this browser kept neither file", async () => {
    await openFromMyGifts();
    await pickClip("clip000002");
    await useEditor.getState().uploadPending();
    expect(await useEditor.getState().syncNow()).toBe(true);
    const { video } = rows()[0].data as GiftData;
    expect(video).toEqual({ url: `gifts/${OLD}/clip000002.mp4`, poster: `gifts/${OLD}/clip000002p.webp` });
    useEditor.getState().flushLocal();
    // A private tab, or an iPhone that never finished writing them down.
    for (const id of ["clip000002", "clip000002p"]) await deleteBlob(id);
    covered();

    await comeBackFromPaying();
    expect(useEditor.getState().serializedForServer().video).toEqual(video);
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true });
  });

  /** A gift that is out already, opened from My gifts by its sender. */
  async function openSentGift() {
    fake.tables.gifts = [draftRow({ user_id: OTHER.id, status: "live", published_at: "2026-12-24T20:10:00.000Z", updated_at: "2026-12-24T20:10:00.000Z", storage_pruned_at: null })];
    fake.tables.gift_views = [{ id: "v1", gift_id: OLD }];
    world.user = OTHER;
    await openById(OLD);
  }

  /** Its recipient opens it, `later` ms from now: the clean-up marks the row, and the database says that the row changed then. */
  async function recipientOpens(later = 0) {
    await pruneOpenedGiftStorage(OLD);
    expect(rows()[0].storage_pruned_at).toBeTruthy();
    rows()[0].updated_at = new Date(Date.now() + later).toISOString();
  }

  it("does so for a clip its row doesn't list yet, however many times the gift is opened before it is sent", async () => {
    await openSentGift();
    await pickClip("clip000003");
    await useEditor.getState().uploadPending();
    expect(await useEditor.getState().syncNow()).toBe(false);
    useEditor.getState().flushLocal();
    for (const id of ["clip000003", "clip000003p"]) await deleteBlob(id);

    // The first payment is cancelled, the second goes through.
    for (let visit = 1; visit <= 2; visit++) {
      await comeBackFromPaying();
      useEditor.getState().saveHere();
      // Shown by its address, saved by its place in Storage.
      expect(useEditor.getState().data.video?.url).toMatch(/^https:\/\/files\.example\//);
      expect(useEditor.getState().serializedForServer().video).toEqual({ url: `gifts/${OLD}/clip000003.mp4`, poster: `gifts/${OLD}/clip000003p.webp` });
    }
    covered();
    expect(stuck()).toEqual([]);
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true });
  });

  it("keeps the photo being paid for on a sent gift when its recipient opens that gift meanwhile", async () => {
    await openSentGift();
    await pickPhoto("photo00005");
    await useEditor.getState().uploadPending();
    // The row takes it only once it is paid for, and the first opening clears away what the row doesn't list.
    expect(await useEditor.getState().syncNow()).toBe(false);
    await pruneOpenedGiftStorage(OLD);
    covered();

    await comeBackFromPaying();
    expect(stuck()).toEqual([]);
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true });
    expect(photosOf(rows()[0])).toEqual([...PHOTOS, "photo00005"].map(oldFile));
    expect(photosOf(rows()[0]).filter((path) => !world.stored.has(path))).toEqual([]);
    await deleteBlob("photo00005");
  });

  it("sends again a file that was cleared away because the gift waited longer than a day", async () => {
    await openSentGift();
    await pickPhoto("photo00006");
    await useEditor.getState().uploadPending();
    expect(await useEditor.getState().syncNow()).toBe(false);
    // Nothing lists it yet, so the daily sweep takes it.
    expect(world.stored.delete(oldFile("photo00006"))).toBe(true);
    covered();

    await comeBackFromPaying();
    await vi.waitFor(() => expect(stuck()).toEqual([]));
    expect(world.stored.has(oldFile("photo00006"))).toBe(true);
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true });
    expect(photosOf(rows()[0])).toEqual([...PHOTOS, "photo00006"].map(oldFile));

    // On a phone that has lost its own copy too, it is named instead.
    await pickPhoto("photo00007");
    await useEditor.getState().uploadPending();
    useEditor.getState().flushLocal();
    world.stored.delete(oldFile("photo00007"));
    await deleteBlob("photo00007");
    await comeBackFromPaying();
    expect(stuck()).toEqual([{ group: "photos", count: 1, title: undefined, reason: "missing", retryable: false }]);
    await deleteBlob("photo00006");
  });

  it("names such a file on a later visit too, when this browser keeps no files: it never sends a gift without them", async () => {
    await openSentGift();
    await pickPhoto("photo00009");
    await pickClip("clip000004");
    await useEditor.getState().uploadPending();
    expect(await useEditor.getState().syncNow()).toBe(false);
    useEditor.getState().flushLocal();
    for (const id of ["photo00009", "clip000004", "clip000004p"]) await deleteBlob(id);
    // The first payment is cancelled. The gift is as it was, shown from Storage.
    await comeBackFromPaying();
    useEditor.getState().saveHere();
    expect(stuck()).toEqual([]);

    // The second goes through, after the daily sweep.
    for (const file of ["photo00009.webp", "clip000004.mp4", "clip000004p.webp"]) expect(world.stored.delete(`gifts/${OLD}/${file}`)).toBe(true);
    covered();
    await comeBackFromPaying();
    expect(stuck().map(({ group, reason }) => [group, reason])).toEqual([["video", "missing"], ["photos", "missing"]]);
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: false });
    expect(photosOf(rows()[0])).toEqual(PHOTOS.map(oldFile));
  });

  it("sends a crop that was still on its way up when they left, not the photo as it was", async () => {
    await openSentGift();
    const [id] = PHOTOS;
    const crop = new Blob(["the crop"], { type: "image/webp" });
    await putBlob(id, crop);
    // As editPhoto leaves it: the same photo, on this device alone until it is up.
    const objectUrl = URL.createObjectURL(crop);
    useEditor.setState((s) => ({ assets: { ...s.assets, [id]: { ...s.assets[id], objectUrl, local: true, storagePath: undefined, status: "local" } } }));
    useEditor.getState().patch({ photos: useEditor.getState().data.photos.map((p) => (p.id === id ? { ...p, url: objectUrl } : p)) });
    covered();

    world.putAt.clear();
    await comeBackFromPaying();
    await vi.waitFor(() => expect(stuck()).toEqual([]));
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true });
    // The crop alone: the other photo is where it was.
    expect([...world.putAt.keys()]).toEqual([oldFile(id)]);
  });

  it("lets a clip go out without its still frame when nobody has that, and finds one that did go up", async () => {
    await openFromMyGifts();
    await pickClip("clip000005");
    // Left before the frame was up, in a browser that keeps no files.
    useEditor.setState((s) => ({ assets: { ...s.assets, clip000005: { ...s.assets.clip000005, status: "uploaded", storagePath: `gifts/${OLD}/clip000005.mp4` } } }));
    world.stored.add(`gifts/${OLD}/clip000005.mp4`);
    useEditor.getState().flushLocal();
    for (const id of ["clip000005", "clip000005p"]) await deleteBlob(id);
    covered();
    await comeBackFromPaying();
    expect(stuck()).toEqual([]);
    expect(useEditor.getState().serializedForServer().video).toEqual({ url: `gifts/${OLD}/clip000005.mp4` });
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true });

    // The other way round: the frame went up, the clip didn't, and only the clip is still on this device.
    await openFromMyGifts();
    await pickClip("clip000006");
    const video = { url: `gifts/${OLD}/clip000006.mp4`, poster: `gifts/${OLD}/clip000006p.webp` };
    useEditor.setState((s) => ({ assets: { ...s.assets, clip000006p: { ...s.assets.clip000006p, status: "uploaded", storagePath: video.poster } } }));
    world.stored.add(video.poster);
    useEditor.getState().flushLocal();
    rows()[0].data = { ...(rows()[0].data as GiftData), video: { url: "idb:clip000006", poster: video.poster } };
    await deleteBlob("clip000006p");
    covered();
    await comeBackFromPaying();
    await vi.waitFor(() => expect(stuck()).toEqual([]));
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true });
    expect((rows()[0].data as GiftData).video).toEqual(video);
    await deleteBlob("clip000006");
  });

  it("opens the gift all the same when the line drops while it asks for its files' addresses", async () => {
    await openSentGift();
    await pickPhoto("photo00008");
    await useEditor.getState().uploadPending();
    useEditor.getState().flushLocal();
    const loaded = await loadGiftForEdit(OLD);
    world.offline = true;
    if (loaded.ok) await useEditor.getState().init({ slug: SLUG, manifest, initial: blank, authed: true, userId: OTHER.id, remote: structuredClone(loaded.data) as RemoteGift, back: true });
    world.offline = false;
    // Not told that any of them is gone, it takes them all for sent, as it did.
    expect(useEditor.getState()).toMatchObject({ hydrated: true, giftId: OLD, data: { recipientName: "Leo" } });
    expect(stuck()).toEqual([]);
    expect(useEditor.getState().serializedForServer().photos.map((p) => p.url)).toEqual([...PHOTOS, "photo00008"].map(oldFile));
    await deleteBlob("photo00008");
  });

  it("takes no opening by the recipient for a change made on another device: what is being paid for stays", async () => {
    await openSentGift();
    useEditor.getState().patch({ message: "One more thing." });
    useEditor.getState().setRemoveWatermark(true);
    expect(await useEditor.getState().syncNow()).toBe(false);
    await recipientOpens(600_000);
    covered();
    await comeBackFromPaying();
    expect(useEditor.getState()).toMatchObject({ removeWatermark: true, data: { message: "One more thing." } });

    // Sent again from the laptop, it has changed: its words are the row's.
    const sent = new Date(Date.now() + 600_000).toISOString();
    Object.assign(rows()[0], { data: { ...(rows()[0].data as GiftData), message: "Sent again from the laptop." }, published_at: sent, updated_at: sent, storage_pruned_at: null });
    await comeBackFromPaying();
    expect(useEditor.getState().data.message).toBe("Sent again from the laptop.");
  });

  it("never puts this device's older copy over what was changed on another one, once the recipient has opened that", async () => {
    // Made on this phone and sent, with a mistake in it and both photos.
    await openFromMyGifts();
    covered();
    await comeBackFromPaying();
    useEditor.getState().patch({ message: "Sent from the phone, with a mistake." });
    const sent = await sendGift({ removeWatermark: false });
    if (!sent.ok) throw new Error(sent.error);
    useEditor.getState().markPublished(sent.data.shortId, sent.data.status);
    useEditor.getState().flushLocal();
    fake.tables.gift_views = [{ id: "v1", gift_id: OLD }];

    // Put right on the laptop days later, one photo taken out. A sent gift saves by itself: it isn't sent again.
    const right = { ...(rows()[0].data as GiftData), message: "Put right on the laptop.", photos: (rows()[0].data as GiftData).photos.slice(0, 1) };
    expect(await saveDraft({ giftId: OLD, data: right, expectDraft: false })).toMatchObject({ ok: true });
    rows()[0].updated_at = new Date(Date.now() + 4 * 86_400_000).toISOString();
    world.stored.delete(oldFile(PHOTOS[1]));
    await recipientOpens(5 * 86_400_000);

    // Something else is bought on the laptop, and the card in My gifts tapped on the phone.
    waiting.clear();
    await openById(OLD, { back: true });
    expect(useEditor.getState()).toMatchObject({ keptHere: false, data: { message: "Put right on the laptop." } });
    // Nothing is pressed, and the editor saves by itself.
    await vi.waitFor(() => expect(stuck()).toEqual([]));
    letTheEditorSave();
    await vi.waitFor(() => expect(useEditor.getState().save).not.toBe("saving"));
    expect(rows()[0].data).toMatchObject({ message: "Put right on the laptop.", photos: [{ url: oldFile(PHOTOS[0]) }] });
    expect(photosOf(rows()[0])).toHaveLength(1);
  });

  it("goes by the server's clock: a phone running ten minutes slow still knows its own gift", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const TEN = 10 * 60_000;
    const now = Date.parse("2026-12-25T12:00:00.000Z");
    /** The gift read by the server, whose clock is right, and opened on the phone a moment later. */
    const comeBackAt = async (time: number) => {
      vi.setSystemTime(time);
      const loaded = await loadGiftForEdit(OLD);
      vi.setSystemTime(time - TEN + 2_000);
      if (loaded.ok) await useEditor.getState().init({ slug: SLUG, manifest, initial: blank, authed: true, userId: OTHER.id, remote: structuredClone(loaded.data) as RemoteGift, back: true });
    };
    vi.setSystemTime(now - TEN);
    await openFromMyGifts();
    useEditor.getState().setPassword("marmalade");
    useEditor.getState().flushLocal();
    rows()[0].updated_at = new Date(now + 1_000).toISOString();
    await comeBackAt(now + 180_000);
    expect(useEditor.getState()).toMatchObject({ keptHere: true, password: "marmalade" });

    // And still sees that another device has changed it since.
    rows()[0].updated_at = new Date(now + 300_000).toISOString();
    await comeBackAt(now + 400_000);
    expect(useEditor.getState().keptHere).toBe(false);
  });

  it("goes out by itself after signing in on its own send screen, just as it stands there", async () => {
    // The session had ended. The code typed there only changes the address: nothing is opened again.
    await openFromMyGifts();
    const { status, keptHere } = useEditor.getState();
    expect(goesOutByItself({ resume: true, status, keptHere })).toBe(true);
  });

  it("keeps an edit to a sent gift that its row refuses until it is paid for", async () => {
    await openSentGift();
    useEditor.getState().patch({ message: "One more thing." });
    useEditor.getState().setRemoveWatermark(true);
    expect(await useEditor.getState().syncNow()).toBe(false);
    expect((rows()[0].data as GiftData).message).toBe(gift.message);
    covered();

    await comeBackFromPaying();
    expect(useEditor.getState()).toMatchObject({ giftId: OLD, status: "live", removeWatermark: true, data: { message: "One more thing." } });
  });

  it("takes the words from the account when they were changed on another device meanwhile, and the date chosen here all the same", async () => {
    await openFromMyGifts();
    useEditor.getState().setSchedule({ enabled: true, unlockAt: "2027-02-14T08:00:00.000Z", timezone: "Europe/Riga" });
    useEditor.getState().flushLocal();
    Object.assign(rows()[0], { data: { ...(rows()[0].data as GiftData), message: "Written again on the laptop." }, updated_at: new Date(Date.now() + 600_000).toISOString() });

    await comeBackFromPaying();
    expect(useEditor.getState()).toMatchObject({ data: { message: "Written again on the laptop." }, schedule: { enabled: true, unlockAt: "2027-02-14T08:00:00.000Z" } });
    // Another date or a password may have been chosen there, which its row doesn't say: it waits for the button.
    expect(useEditor.getState().keptHere).toBe(false);

    // This device's own save lands on the row a moment after its copy here: nobody changed anything.
    useEditor.getState().patch({ message: "Typed here again." });
    useEditor.getState().flushLocal();
    rows()[0].updated_at = new Date(Date.now() + 5_000).toISOString();
    await comeBackFromPaying();
    expect(useEditor.getState()).toMatchObject({ keptHere: true, data: { message: "Typed here again." } });
  });

  it("never opens a gift with another one's copy, nor with a draft's once it has gone out", async () => {
    await openFromMyGifts();
    useEditor.getState().patch({ message: "Still a draft here." });
    useEditor.getState().flushLocal();
    const draftHere = kept.get(`ethos:draft:${SLUG}:${OLD}`)!;
    // Published from the laptop while this phone was at the checkout.
    Object.assign(rows()[0], { status: "live", published_at: new Date().toISOString() });
    await openById(OLD, { back: true });
    expect(useEditor.getState()).toMatchObject({ status: "live", keptHere: false, data: { message: gift.message } });

    // A draft that moved to a fresh row leaves its words under the name of the one it was opened by.
    rows()[0].status = "draft";
    kept.set(`ethos:draft:${SLUG}:${OLD}`, JSON.stringify({ ...JSON.parse(draftHere), giftId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb" }));
    await openById(OLD, { back: true });
    expect(useEditor.getState()).toMatchObject({ keptHere: false, data: { message: gift.message } });
  });

  it("finds what was on the send screen when they left, not what was chosen another time and never sent", async () => {
    await openFromMyGifts();
    useEditor.getState().setPassword("last week's");
    useEditor.getState().flushLocal();

    // Opened again in My gifts, the gift is read from the account, as ever: no password on the screen.
    await openById(OLD);
    expect(useEditor.getState().password).toBe("");
    useEditor.getState().saveHere();
    await comeBackFromPaying();
    expect(useEditor.getState()).toMatchObject({ password: "", keptHere: true });
  });

  it("says so when this device has no copy of it: what was chosen for it can't be known", async () => {
    await openFromMyGifts();
    kept.clear();
    await openById(OLD, { back: true });
    expect(useEditor.getState()).toMatchObject({ keptHere: false, giftId: OLD, data: { recipientName: "Leo" } });
  });

  it("finds a gift made on the template's own page there, as before", async () => {
    await openOnThisPhone();
    expect(useEditor.getState().comesBackBy()).toBeNull();
    await comeBackFromPaying();
    expect(useEditor.getState()).toMatchObject({ giftId: OLD, keptHere: true, data: { recipientName: "Leo" } });
    // Its row can be gone by then, and this phone's copy still goes out: naming the row would lose it.
    fake.tables.gifts = [];
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true, data: { status: "live" } });
  });

  it("leaves a reply to its own address, which already says it is one", async () => {
    await useEditor.getState().init({ slug: SLUG, manifest, initial: gift, authed: true, userId: BUYER.id, reply: true });
    expect(await useEditor.getState().ensureRemote()).toBeTruthy();
    expect(useEditor.getState().comesBackBy()).toBeNull();
  });

  it("follows a gift from My gifts to the fresh draft it moved to when its own was gone", async () => {
    await openFromMyGifts();
    const grandmas = anotherGiftOnThePage();
    fake.tables.gifts = [];
    useEditor.getState().patch({ message: "Typed after it was deleted." });
    expect(await useEditor.getState().syncNow()).toBe(true);
    const [fresh] = rows();
    expect(fresh.id).not.toBe(OLD);
    covered();

    await comeBackFromPaying();
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true, giftId: fresh.id });
    expect(rows().map((row) => [row.status, (row.data as GiftData).message])).toEqual([["live", "Typed after it was deleted."]]);
    expect(kept.get(`ethos:draft:${SLUG}`)).toBe(grandmas);
  });

  it("goes back to the page when the gift was moved there to sign in with the account that paid", async () => {
    await openFromMyGifts();
    expect(await useEditor.getState().canKeepOnPage()).toBe(true);
    expect(useEditor.getState().keepOnPage()).toBe(true);
    expect(useEditor.getState().comesBackBy()).toBeNull();
  });

  it("opens a sent gift again to pay for more on it: its copy has left the template's page", async () => {
    await openOnThisPhone();
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true });
    useEditor.getState().markPublished("old234ab", "live");
    expect(useEditor.getState().comesBackBy()).toBe(OLD);
  });

  it("keeps the form on the screen while a gift from My gifts moves to a fresh draft", async () => {
    await openFromMyGifts();
    expect(holdsGift(useEditor.getState(), SLUG, OLD)).toBe(true);
    fake.tables.gifts = [];
    expect(await useEditor.getState().syncNow()).toBe(true);
    expect(useEditor.getState().giftId).not.toBe(OLD);
    // The editor draws the form only while the store holds the gift it opened.
    expect(holdsGift(useEditor.getState(), SLUG, OLD)).toBe(true);
    // Never another gift's: one of another template, or another id of this one.
    expect(holdsGift(useEditor.getState(), "the-letter", null)).toBe(false);
    expect(holdsGift(useEditor.getState(), SLUG, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb")).toBe(false);
  });

  it("nor takes it away from a gift made on the template's page, whose address names it once it is out", async () => {
    await openOnThisPhone();
    expect(holdsGift(useEditor.getState(), SLUG, OLD)).toBe(true);
  });
});

describe("publishing a gift whose draft row is gone", () => {
  it("goes out by itself in a fresh draft when the old one was deleted in My gifts, its files sent again", async () => {
    await openOnThisPhone();
    expect(await deleteGift(OLD)).toEqual({ ok: true, data: null });
    expect(rows()).toEqual([]);
    expect(world.stored.size).toBe(0);

    const sent = await sendGift({ removeWatermark: false });

    expect(sent).toMatchObject({ ok: true, data: { status: "live" } });
    expect(rows()).toHaveLength(1);
    const [row] = rows();
    expect(row).toMatchObject({ user_id: BUYER.id, template_slug: SLUG, status: "live" });
    expect(photosOf(row)).toEqual(PHOTOS.map((id) => `gifts/${row.id}/${id}.webp`));
    expect([...world.stored].sort()).toEqual(photosOf(row));
  });

  it("does the same when the row belongs to another account this phone was signed in to, and leaves that account's draft alone", async () => {
    fake.tables.gifts = [draftRow({ user_id: OTHER.id })];
    const theirs = structuredClone(rows()[0]);
    await openOnThisPhone();

    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true, data: { status: "live" } });
    expect(rows()).toHaveLength(2);
    expect(rows()[0]).toEqual(theirs);
    expect(rows()[1]).toMatchObject({ user_id: BUYER.id, status: "live" });
    expect(photosOf(rows()[1])).toEqual(PHOTOS.map((id) => `gifts/${rows()[1].id}/${id}.webp`));
  });

  it("says which files this phone can't send again, publishes nothing without them, and goes out once they are taken out", async () => {
    await deleteBlob(PHOTOS[1]);
    await openOnThisPhone();
    await deleteGift(OLD);

    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: false, error: "files_missing" });
    const { data, assets, giftId } = useEditor.getState();
    expect(stuckUploads(data, assets)).toEqual([{ group: "photos", count: 1, title: undefined, reason: "missing", retryable: false }]);
    // Nothing went out; what this phone still holds is already in the fresh draft.
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toMatchObject({ id: giftId, status: "draft" });
    expect([...world.stored]).toEqual([`gifts/${giftId}/${PHOTOS[0]}.webp`]);

    await useEditor.getState().dropStuckUploads("photos");
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true });
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toMatchObject({ id: giftId, status: "live" });
    expect(photosOf(rows()[0])).toEqual([`gifts/${giftId}/${PHOTOS[0]}.webp`]);
  });

  it("sends again every file this phone holds of a gift opened from My gifts, and calls none of them missing", async () => {
    await onThisPhone();
    fake.tables.gifts = [draftRow({ data: withEveryFile() })];
    await openRow(rows()[0]);
    await deleteGift(OLD);

    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true });
    expect(stuck()).toEqual([]);
    expect(rows()).toHaveLength(1);
    const [row] = rows();
    const at = (id: string, ext: string) => `gifts/${row.id}/${id}.${ext}`;
    expect(photosOf(row)).toEqual(PHOTOS.map((id) => at(id, "webp")));
    expect(row.data).toMatchObject({ music: { url: at(FILES.song, "mp3") }, video: { url: at(FILES.clip, "mp4"), poster: at(FILES.frame, "webp") }, voiceNote: { url: at(FILES.voice, "webm"), duration: 4 } });
    // The editor goes on showing them from this phone: the old folder is empty.
    const { data } = useEditor.getState();
    for (const url of [...data.photos.map((p) => p.url), data.video?.url, data.video?.poster, data.voiceNote?.url]) expect(url).toMatch(/^blob:/);
  });

  it("asks only for the files this phone has no copy of, and keeps its own", async () => {
    await onThisPhone();
    await deleteBlob(PHOTOS[1]);
    await deleteBlob(FILES.frame);
    fake.tables.gifts = [draftRow({ data: withEveryFile() })];
    await openRow(rows()[0]);
    await deleteGift(OLD);

    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: false, error: "files_missing" });
    expect(stuck()).toEqual([{ group: "photos", count: 1, title: undefined, reason: "missing", retryable: false }]);
    await useEditor.getState().dropStuckUploads();
    for (const id of [PHOTOS[0], FILES.song, FILES.clip, FILES.voice]) expect(await getBlob(id)).toBeTruthy();
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true });
    // A clip without its still frame plays all the same.
    expect((rows()[0].data as GiftData).video).toEqual({ url: `gifts/${rows()[0].id}/${FILES.clip}.mp4` });
  });

  it.each([
    ["Publish", () => sendGift({ removeWatermark: false }).then((sent) => sent.ok)],
    ["the autosave", () => useEditor.getState().syncNow()],
  ])("never writes over another gift waiting on the template's page (%s)", async (_who, save) => {
    const another = anotherGiftOnThePage();
    await openRow(rows()[0]);
    await deleteGift(OLD);

    expect(await save()).toBe(true);
    letTheEditorSave();
    expect(kept.get(`ethos:draft:${SLUG}`)).toBe(another);
    const { shortId, giftId } = useEditor.getState();
    expect(rows().map((row) => row.id)).toEqual([giftId]);
    // Sent, the page's own gift is still there to be finished.
    useEditor.getState().markPublished(shortId!, "live");
    letTheEditorSave();
    expect(kept.get(`ethos:draft:${SLUG}`)).toBe(another);
  });

  it("names every kind of file that went with the row, for a gift opened from My gifts", async () => {
    fake.tables.gifts = [draftRow({ data: withEveryFile() })];
    for (const id of PHOTOS) await deleteBlob(id);
    await openRow(rows()[0]);
    await deleteGift(OLD);

    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: false, error: "files_missing" });
    const missing = { reason: "missing", retryable: false };
    expect(stuck()).toEqual([
      { group: "song", count: 1, title: "Our song", ...missing },
      { group: "video", count: 1, title: undefined, ...missing },
      { group: "voice", count: 1, title: undefined, ...missing },
      { group: "photos", count: 2, title: undefined, ...missing },
    ]);
    // Its own "Remove" buttons clear them.
    await useEditor.getState().dropStuckUploads();
    expect(stuck()).toEqual([]);
    const { data } = useEditor.getState();
    expect([data.photos, data.music, data.video, data.voiceNote]).toEqual([[], undefined, undefined, undefined]);
  });

  it.each(["live", "scheduled"] as const)("never replaces a gift that is already out (%s) with a copy", async (status) => {
    await openOnThisPhone();
    useEditor.setState({ status });
    fake.tables.gifts = [];

    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: false, error: "not_found" });
    expect(rows()).toEqual([]);
    expect(useEditor.getState()).toMatchObject({ giftId: OLD, status });
  });

  it("keeps the draft when the database only failed to answer: nothing is gone", async () => {
    await openOnThisPhone();
    fake.failNext("gifts", "select", "canceling statement due to statement timeout", "57014");

    const refused = await sendGift({ removeWatermark: false });
    expect(refused).toMatchObject({ ok: false, error: "unavailable" });
    expect(rows().map((row) => [row.id, row.status])).toEqual([[OLD, "draft"]]);
    expect(useEditor.getState().giftId).toBe(OLD);

    // The autosave asks the same question, and moved a good draft away on the same hiccup.
    fake.failNext("gifts", "select", "canceling statement due to statement timeout", "57014");
    expect(await useEditor.getState().syncNow()).toBe(false);
    expect(rows().map((row) => row.id)).toEqual([OLD]);
    expect(useEditor.getState()).toMatchObject({ giftId: OLD, save: "error" });

    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true });
    expect(rows().map((row) => [row.id, row.status])).toEqual([[OLD, "live"]]);
  });

  it("moves to a fresh draft once, never round and round", async () => {
    await openOnThisPhone();
    // Every look for the row finds none, the fresh one too: the refused publish, the save, the second publish.
    for (let i = 0; i < 6; i++) fake.failNext("gifts", "select", "no rows", "PGRST116");

    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: false, error: "not_found" });
    expect(fake.calls.filter((call) => call.table === "gifts" && call.op === "insert")).toHaveLength(1);
  });

  it("sends the second time what was asked for the first time: the date, the password, the footer off", async () => {
    await openOnThisPhone();
    await deleteGift(OLD);
    const unlockAt = new Date(Date.now() + 86_400_000).toISOString();

    const sent = await sendGift({ removeWatermark: true, password: "marmalade", schedule: { unlockAt, timezone: "Europe/Riga" } });

    expect(sent).toMatchObject({ ok: true, data: { status: "scheduled" } });
    expect(rows()[0]).toMatchObject({ status: "scheduled", unlock_at: unlockAt, timezone: "Europe/Riga", watermark: false });
    expect(world.passwords).toEqual([{ p_gift_id: rows()[0].id, p_password: "marmalade" }]);
  });

  it("answers with the id the gift went out under, the old one never", async () => {
    await openOnThisPhone();
    await deleteGift(OLD);
    const sent = await sendGift({ removeWatermark: false });
    expect(sent).toMatchObject({ ok: true, giftId: rows()[0].id });
    expect(useEditor.getState()).toMatchObject({ giftId: rows()[0].id, shortId: rows()[0].short_id });
  });

  it.each([
    ["the autosave a moment before", () => [useEditor.getState().syncNow(), sendGift({ removeWatermark: false })] as const, 1],
    ["the autosave a moment after", () => [sendGift({ removeWatermark: false }), useEditor.getState().syncNow()] as const, 0],
  ])("makes one fresh draft between them when %s finds the row gone too", async (_when, both, at) => {
    await openOnThisPhone();
    await deleteGift(OLD);

    const results = await Promise.all(both());

    expect(results[at]).toMatchObject({ ok: true, data: { status: "live" } });
    expect(rows()).toHaveLength(1);
    expect(photosOf(rows()[0])).toEqual(PHOTOS.map((id) => `gifts/${rows()[0].id}/${id}.webp`));
  });

  describe("when another gift is open by the time its files are up again", () => {
    const NEXT = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
    const nextRow = () => draftRow({ id: NEXT, short_id: "nxt234ab", data: { ...gift, recipientName: "Not ready yet", message: "Still thinking.", photos: [] } });
    const recipients = () => rows().map((row) => [row.status, (row.data as GiftData).recipientName ?? ""]);

    /** Publish pressed, the files on their way over a slow line, and the sheet left for another gift. */
    async function leaveWhileSending(open: () => Promise<void>) {
      let up!: () => void;
      world.slow = new Promise<void>((done) => (up = done));
      const sending = sendGift({ removeWatermark: false });
      await vi.waitFor(() => expect(world.uploading).toBeGreaterThan(0));
      await open();
      return { sending, up };
    }

    it("sends nothing the sender never pressed Publish on, and mixes no words up", async () => {
      await openOnThisPhone();
      await deleteGift(OLD);
      const { sending, up } = await leaveWhileSending(async () => {
        fake.tables.gifts = [...rows(), nextRow()];
        await openRow(nextRow());
      });
      up();

      expect(await sending).toMatchObject({ ok: false });
      expect(rows().map((row) => row.status)).toEqual(["draft", "draft"]);
      expect(recipients()[1]).toEqual(["draft", "Not ready yet"]);
      expect(recipients()[0][1]).not.toBe("Not ready yet");
      expect(useEditor.getState()).toMatchObject({ giftId: NEXT, status: "draft" });
    });

    it("gives a new gift a row of its own, not the one being made for the gift before it", async () => {
      await openOnThisPhone();
      await deleteGift(OLD);
      const { sending, up } = await leaveWhileSending(async () => {
        await useEditor.getState().init({ slug: SLUG, manifest, initial: blank, authed: true, userId: BUYER.id, reply: true });
        useEditor.getState().patch({ recipientName: "Not ready yet" });
      });
      const saved = useEditor.getState().syncNow();
      up();

      expect(await saved).toBe(true);
      expect(await sending).toMatchObject({ ok: false });
      expect(rows()).toHaveLength(2);
      expect(rows().map((row) => row.status)).toEqual(["draft", "draft"]);
      const own = rows().find((row) => row.id === useEditor.getState().giftId)!;
      expect((own.data as GiftData).recipientName).toBe("Not ready yet");
      expect(recipients().filter(([, name]) => name === "Not ready yet")).toHaveLength(1);
    });

    /** A gift just started on the template's page: both photos picked, no row yet. */
    async function startNewGift() {
      const draft = JSON.parse(anotherGiftOnThePage()!) as EditorDraft;
      kept.set(`ethos:draft:${SLUG}`, JSON.stringify({ ...draft, data: gift }));
      fake.tables.gifts = [nextRow()];
      await useEditor.getState().init({ slug: SLUG, manifest, initial: blank, authed: true, userId: BUYER.id });
      expect(useEditor.getState()).toMatchObject({ giftId: null, data: { recipientName: "Leo" } });
    }
    const held = () => {
      let release!: () => void;
      return { until: new Promise<void>((done) => (release = done)), release };
    };
    /** The gift open now is the next one, whole, and nobody else's row holds its words. */
    const nextIsUntouched = () => {
      expect(useEditor.getState()).toMatchObject({ giftId: NEXT, shortId: "nxt234ab", status: "draft", data: { recipientName: "Not ready yet", message: "Still thinking." } });
      expect(recipients().filter(([, name]) => name === "Not ready yet")).toHaveLength(1);
      expect(rows().find((row) => row.id === NEXT)!.data).toMatchObject({ recipientName: "Not ready yet" });
    };

    it("saves none of its words in the row the autosave has just made for the first one", async () => {
      await startNewGift();
      const line = held();
      world.slow = line.until;
      const saving = useEditor.getState().syncNow();
      await vi.waitFor(() => expect(world.uploading).toBeGreaterThan(0));
      await openRow(nextRow());
      line.release();

      expect(await saving).toBe(false);
      nextIsUntouched();
      // The first one is still on its page, every word of it.
      expect(JSON.parse(kept.get(`ethos:draft:${SLUG}`)!).data).toMatchObject({ recipientName: "Leo", message: gift.message });
    });

    it("keeps its own row when the first one's is made late", async () => {
      await startNewGift();
      const line = held();
      world.answering = line.until;
      const saving = useEditor.getState().syncNow();
      await openRow(nextRow());
      line.release();

      expect(await saving).toBe(false);
      nextIsUntouched();
    });

    it("keeps its own row when the first one is still looking up its files to leave a draft that is gone", async () => {
      await openOnThisPhone();
      await deleteGift(OLD);
      fake.tables.gifts = [nextRow()];
      const line = held();
      world.reads = 0;
      world.reading = line.until;
      const saving = useEditor.getState().syncNow();
      await vi.waitFor(() => expect(world.reads).toBeGreaterThan(0));
      await openRow(nextRow());
      line.release();

      expect(await saving).toBe(false);
      nextIsUntouched();
    });

    it("marks only the gift that went out as sent: the one open now keeps its draft", async () => {
      await openRow(rows()[0]);
      const sent = useEditor.getState().shortId!;
      const another = anotherGiftOnThePage();
      await signInAsBuyer();
      // The answer to the first one arrives now.
      useEditor.getState().markPublished(sent, "live");
      letTheEditorSave();
      expect(useEditor.getState()).toMatchObject({ status: "draft", data: { recipientName: "Grandma" } });
      expect(JSON.parse(kept.get(`ethos:draft:${SLUG}`)!).data).toEqual(JSON.parse(another!).data);
    });
  });

  it("gives its row to whoever asks while its files are still going up: only sending waits for them", async () => {
    let up!: () => void;
    world.slow = new Promise<void>((done) => (up = done));
    await openOnThisPhone();
    await deleteGift(OLD);
    const saving = useEditor.getState().syncNow();
    await vi.waitFor(() => expect(world.uploading).toBeGreaterThan(0));

    // A group card's link hangs off the row alone: it never waits for a long video.
    const row = await Promise.race([useEditor.getState().ensureRemote(), new Promise((late) => setTimeout(late, 200, "still waiting"))]);
    expect(row).toBe(rows()[0].id);
    const sending = sendGift({ removeWatermark: false });
    up();
    expect(await sending).toMatchObject({ ok: true });
    await saving;
    expect(rows().map((r) => r.status)).toEqual(["live"]);
  });

  it("is a refusal, not an error thrown at the button, when the connection drops", async () => {
    await openOnThisPhone();
    world.offline = true;
    await expect(sendGift({ removeWatermark: false })).resolves.toMatchObject({ ok: false, error: "unreachable" });
    world.offline = false;
    await expect(sendGift({ removeWatermark: false })).resolves.toMatchObject({ ok: true });
  });
});

describe("a gift whose draft row went before all its files were sent", () => {
  it("moves to a fresh draft by itself when Storage refuses the rest, instead of leaving Publish greyed out for good", async () => {
    fake.tables.gifts = [];
    world.stored.clear();
    await openOnThisPhone({ sent: [PHOTOS[0]] });
    await vi.waitFor(() => expect(useEditor.getState().assets[PHOTOS[1]]).toMatchObject({ status: "error", error: "unauthorized" }));

    // Nothing pressed, nothing edited.
    letTheEditorSave();
    await vi.waitFor(() => expect(useEditor.getState().save).toBe("saved"));

    expect(rows()).toHaveLength(1);
    expect([...world.stored].sort()).toEqual(PHOTOS.map((id) => `gifts/${rows()[0].id}/${id}.webp`));
    expect(await sendGift({ removeWatermark: false })).toMatchObject({ ok: true });
    expect(rows()).toHaveLength(1);
  });

  it("asks once, not for ever, when Storage refuses a file of a gift that is there", async () => {
    world.stored.clear();
    world.owns = () => false;
    await openOnThisPhone({ sent: [PHOTOS[0]] });
    await vi.waitFor(() => expect(useEditor.getState().assets[PHOTOS[1]]).toMatchObject({ status: "error", error: "unauthorized" }));

    const saves = () => fake.calls.filter((call) => call.table === "gifts" && call.op === "update").length;
    letTheEditorSave();
    await vi.waitFor(() => expect(saves()).toBe(1));
    await vi.waitFor(() => expect(useEditor.getState().save).toBe("saved"));

    expect(waiting.size).toBe(0);
    expect(rows().map((row) => row.id)).toEqual([OLD]);
  });
});
