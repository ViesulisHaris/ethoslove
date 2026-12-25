/**
 * The clean-up after a sent gift is opened for the first time (lib/gift/storage-cleanup.ts): uploads
 * the gift doesn't list go, the picture taken out again before sending, say. A photo added to a gift
 * that is already out isn't listed either until it is paid for, and its sender can be at the checkout
 * at that very moment. Against the in-memory database, with a folder of files standing in for Storage.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FakeDb } from "./helpers/fake-db";

const state = vi.hoisted(() => ({ client: null as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/admin", () => ({ getSupabaseAdminClient: () => state.client }));
const { deleteGiftStorage, pruneOpenedGiftStorage } = await import("@/lib/gift/storage-cleanup");

const GIFT = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const NOW = Date.parse("2026-12-25T12:00:00.000Z");
const HOUR = 3_600_000;
const ago = (hours: number) => new Date(NOW - hours * HOUR).toISOString();
const listed = (id: string) => `gifts/${GIFT}/${id}.webp`;
/** When its sender last changed the gift. */
const CHANGED = ago(40);

let fake: FakeDb;
/** Every file in Storage, and when it was put there and last written. */
let files: Map<string, { created_at?: string; updated_at?: string }>;
let whileListing: () => void;
const there = () => [...files.keys()].map((path) => path.split("/").pop());
const row = () => fake.rows("gifts")[0];
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  files = new Map([[listed("inside"), { created_at: ago(72), updated_at: ago(72) }]]);
  whileListing = () => {};
  fake = new FakeDb({
    gifts: [{ id: GIFT, status: "live", storage_pruned_at: null, updated_at: CHANGED, data: { photos: [{ id: "inside", url: listed("inside") }] } }],
    gift_views: [{ id: "v1", gift_id: GIFT }],
  });
  state.client = {
    from: (table: string) => fake.db.from(table as never),
    storage: {
      from: (bucket: string) => ({
        list: async (folder: string) => (whileListing(), {
          data: [...files].filter(([path]) => path.startsWith(`${bucket}/${folder}/`)).map(([path, times]) => ({ name: path.split("/").pop(), id: path, metadata: {}, ...times })),
          error: null,
        }),
        remove: async (keys: string[]) => (keys.forEach((key) => files.delete(`${bucket}/${key}`)), { data: [], error: null }),
      }),
    },
  };
});
afterEach(() => {
  vi.useRealTimers();
});

describe("a gift opened for the first time", () => {
  it("loses the uploads it doesn't list, once", async () => {
    files.set(listed("taken-out"), { created_at: ago(30), updated_at: ago(30) });
    expect(await pruneOpenedGiftStorage(GIFT)).toEqual({ deleted: 1, kept: 1, errors: [] });
    expect(there()).toEqual(["inside.webp"]);
    // Marked with when its sender last changed it, which the mark itself hides: the database says the row changed now.
    expect(row().storage_pruned_at).toBe(CHANGED);
    expect(await pruneOpenedGiftStorage(GIFT)).toMatchObject({ skipped: "already_pruned" });
  });

  it("isn't marked as done when its sender changes it at that very moment: the next opening looks again", async () => {
    whileListing = () => Object.assign(row(), { updated_at: ago(0) });
    expect(await pruneOpenedGiftStorage(GIFT)).toMatchObject({ deleted: 0, errors: [] });
    expect(row().storage_pruned_at).toBeNull();
    whileListing = () => {};
    await pruneOpenedGiftStorage(GIFT);
    expect(row().storage_pruned_at).toBe(ago(0));
  });

  it("keeps a photo put up in the last day: its sender may be paying for it, and the row only takes it after that", async () => {
    files.set(listed("taken-out"), { created_at: ago(30), updated_at: ago(30) });
    files.set(listed("just-added"), { created_at: ago(0.1), updated_at: ago(0.1) });
    // The same file sent again counts from the last time.
    files.set(listed("sent-again"), { created_at: ago(30), updated_at: ago(1) });
    expect(await pruneOpenedGiftStorage(GIFT)).toEqual({ deleted: 1, kept: 3, errors: [] });
    expect(there()).toEqual(["inside.webp", "just-added.webp", "sent-again.webp"]);
    // Not marked as done: a later opening, or the daily job, looks again.
    expect(row().storage_pruned_at).toBeNull();

    vi.setSystemTime(NOW + 25 * HOUR);
    expect(await pruneOpenedGiftStorage(GIFT)).toMatchObject({ deleted: 2 });
    expect(there()).toEqual(["inside.webp"]);
    expect(row().storage_pruned_at).toBeTruthy();
  });

  it("still clears a file Storage gives no date for", async () => {
    files.set(listed("no-date"), {});
    expect(await pruneOpenedGiftStorage(GIFT)).toMatchObject({ deleted: 1 });
    expect(there()).toEqual(["inside.webp"]);
  });
});

it("a deleted gift takes every file with it, however new", async () => {
  files.set(listed("just-added"), { created_at: ago(0), updated_at: ago(0) });
  expect(await deleteGiftStorage(GIFT)).toMatchObject({ deleted: 2, errors: [] });
  expect(there()).toEqual([]);
});
