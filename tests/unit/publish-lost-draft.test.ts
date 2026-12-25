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
    },
  };
});

const { deleteGift } = await import("@/app/actions/gift");
const { deleteBlob, getBlob, putBlob } = await import("@/lib/editor/blob-store");
const { stuckUploads } = await import("@/lib/editor/failed-uploads");
const { opensAsReply } = await import("@/lib/editor/reply-seed");
const { useEditor } = await import("@/lib/editor/store");
const { sendGift } = await import("@/lib/editor/send-gift");
const { resumePath } = await import("@/components/pricing/offers");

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
        list: async (folder: string) => ({ data: [...world.stored].filter((path) => path.startsWith(`${bucket}/${folder}/`)).map((path) => ({ name: path.split("/").pop(), id: path })), error: null }),
        remove: async (keys: string[]) => (keys.forEach((key) => world.stored.delete(`${bucket}/${key}`)), { data: [], error: null }),
        createSignedUrls: async (keys: string[]) => ({ data: keys.map((key) => ({ path: key, signedUrl: `https://files.example/${key}?token=1` })), error: null }),
      }),
    },
  };
  for (const id of PHOTOS) await putBlob(id, new Blob([id], { type: "image/webp" }));
});
afterEach(async () => {
  // The store outlives a test, and writes a local save still waiting when the next editor opens.
  useEditor.getState().flushLocal();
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
