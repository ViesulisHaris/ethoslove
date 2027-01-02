import { beforeEach, describe, expect, it, vi } from "vitest";

/** 2 Jan 2027: a Safari private tab refuses a Blob but stores plain bytes, and a guest who paid in one sent a gift with no photos. */
const disk = new Map<string, unknown>();
let refuses: (value: unknown) => boolean = () => false;
const set = vi.fn(async (key: string, value: unknown) => {
  if (refuses(value)) throw null;
  disk.set(key, value);
});
vi.mock("idb-keyval", () => ({ set, get: async (k: string) => disk.get(k), del: async (k: string) => void disk.delete(k), keys: async () => [...disk.keys()] }));

/** The page loaded again: what was in memory is gone, the disk is not. */
const load = async () => {
  vi.resetModules();
  return import("@/lib/editor/blob-store");
};
const photo = (text = "photo") => new Blob([text], { type: "image/webp" });

beforeEach(() => {
  disk.clear();
  refuses = () => false;
});

describe("a tab that stores bytes but no Blob", () => {
  beforeEach(() => void (refuses = (v) => v instanceof Blob));

  it("has the photo after leaving the page and coming back", async () => {
    const store = await load();
    await store.putBlob("a", photo());
    expect(store.onlyInThisTab("a")).toBe(false);
    const back = await (await load()).getBlob("a");
    expect([back?.type, await back?.text()]).toEqual(["image/webp", "photo"]);
  });

  it("keeps a file's name, which says what kind an unlabelled song is", async () => {
    await (await load()).putBlob("s", new File(["song"], "ours.m4a"));
    expect(((await (await load()).getBlob("s")) as File).name).toBe("ours.m4a");
  });

  it("keeps the cropped photo, not the one it replaced", async () => {
    const store = await load();
    await Promise.all([store.putBlob("a", photo("whole")), store.putBlob("a", photo("cropped"))]);
    expect(await (await (await load()).getBlob("a"))?.text()).toBe("cropped");
  });

  it("doesn't bring back a photo taken out while it was being written", async () => {
    const store = await load();
    const writing = store.putBlob("a", photo());
    await store.deleteBlob("a");
    await writing;
    expect(disk.size).toBe(0);
  });
});

describe("a tab that stores nothing", () => {
  it("says so until the photo is taken out", async () => {
    refuses = () => true;
    const store = await load();
    const told = vi.fn();
    store.onDiskChange(told);
    await store.putBlob("a", photo());
    expect(store.onlyInThisTab("a")).toBe(true);
    expect(await (await store.getBlob("a"))?.text()).toBe("photo");
    await store.deleteBlob("a");
    expect(store.onlyInThisTab("a")).toBe(false);
    expect(told).toHaveBeenCalled();
  });
});

it("stores a Blob as it is where that works", async () => {
  await (await load()).putBlob("a", photo());
  expect([...disk.values()][0]).toBeInstanceOf(Blob);
});
