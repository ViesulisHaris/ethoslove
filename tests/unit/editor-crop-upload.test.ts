/**
 * 2 Jan 2027: a photo cropped while it was still going up could be sent uncropped. Both went to one
 * place in Storage side by side, and the one that landed last stayed. Here each upload ends when the
 * test says so.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { GiftData } from "@/lib/gift/schema";
import type { TemplateManifest } from "@/templates/types";

const GIFT = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const trips = vi.hoisted(() => [] as { body: string; end: (ok: boolean) => void }[]);
vi.hoisted(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.test";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon";
});
vi.mock("@/lib/editor/upload", async (original) => {
  const real = await original<typeof import("@/lib/editor/upload")>();
  return {
    ...real,
    uploadBlob: async ({ blob }: { blob: Blob }) => {
      const body = await blob.text();
      return new Promise<void>((resolve, reject) => trips.push({ body, end: (ok) => (ok ? resolve() : reject(new real.UploadError("network"))) }));
    },
  };
});
let crops = 0;
vi.mock("@/lib/editor/image", () => ({
  processImageFile: async () => ({ blob: new Blob(["whole"], { type: "image/webp" }), width: 800, height: 600 }),
  transformImage: async () => ({ blob: new Blob([`crop${++crops}`], { type: "image/webp" }), width: 400, height: 400 }),
}));
vi.mock("idb-keyval", () => ({ set: vi.fn(async () => {}), get: vi.fn(async () => undefined), del: vi.fn(async () => {}), keys: vi.fn(async () => []) }));
vi.mock("@/lib/supabase/client", () => ({ getSupabaseBrowserClient: () => ({ auth: { getSession: async () => ({ data: { session: { access_token: "t" } } }) } }) }));
vi.mock("@/app/actions/gift", () => ({
  ensureDraft: vi.fn(async () => ({ ok: true, data: { giftId: GIFT, shortId: "s" } })),
  saveDraft: vi.fn(async () => ({ ok: true, data: { savedAt: "" } })),
  signAssetUrls: vi.fn(async () => ({ ok: true, data: {} })),
}));
const { useEditor } = await import("@/lib/editor/store");

const settle = () => new Promise((r) => setTimeout(r, 20));
const photo = () => useEditor.getState().data.photos[0];
const asset = () => useEditor.getState().assets[photo().id];
const crop = () => useEditor.getState().editPhoto(photo().id, { crop: { x: 0, y: 0, width: 1, height: 1 } });

beforeEach(async () => {
  crops = 0;
  trips.length = 0;
  vi.stubGlobal("window", globalThis);
  await useEditor.getState().init({
    slug: "bouquet",
    manifest: { slug: "bouquet", features: { photos: { min: 0, max: 5 } } } as TemplateManifest,
    initial: { version: 1, templateSlug: "bouquet", locale: "en", photos: [], fields: {} } as unknown as GiftData,
    authed: true,
    userId: "me",
  });
  useEditor.setState({ giftId: GIFT, shortId: "s" });
  await useEditor.getState().addPhotos([new File(["x"], "a.jpg", { type: "image/jpeg" })]);
  await settle();
});
afterEach(() => vi.unstubAllGlobals());

describe("a photo cropped while it goes up", () => {
  it("waits for the first trip to end, and is what stays", async () => {
    expect(trips.map((t) => t.body)).toEqual(["whole"]);
    await crop();
    await settle();
    expect(trips).toHaveLength(1);
    expect(asset()).toMatchObject({ status: "local", storagePath: undefined });
    trips[0].end(true);
    await settle();
    expect(trips.map((t) => t.body)).toEqual(["whole", "crop1"]);
    // The first one landing didn't count as this photo being there.
    expect(asset().status).toBe("uploading");
    trips[1].end(true);
    await settle();
    expect(asset()).toMatchObject({ status: "uploaded", storagePath: `gifts/${GIFT}/${photo().id}.webp` });
  });

  it("is what Publish waits for", async () => {
    await crop();
    let done = false;
    void useEditor.getState().uploadPending().then(() => (done = true));
    trips[0].end(true);
    await settle();
    expect(done).toBe(false);
    trips[1].end(true);
    await settle();
    expect(done).toBe(true);
    expect(trips).toHaveLength(2);
  });

  it("goes up all the same when the first trip broke off, without the old one being tried again", async () => {
    await crop();
    trips[0].end(false);
    await new Promise((r) => setTimeout(r, 1700));
    expect(trips.map((t) => t.body)).toEqual(["whole", "crop1"]);
  });

  it("cropped twice, ends as the second crop", async () => {
    await crop();
    await crop();
    for (let i = 0; i < 3; i++) {
      trips[i]?.end(true);
      await settle();
    }
    expect(trips.at(-1)!.body).toBe("crop2");
    expect(asset().status).toBe("uploaded");
  });
});
