/**
 * The links a recipient's page shows a gift's files by (lib/gift/public.ts). 2 Jan 2027: a few seconds
 * without Storage were kept as "this gift has no links", and its photos stayed away for six days; and a
 * gift opened again after more than a week was shown links that had run out.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const sign = vi.hoisted(() => vi.fn());
/** unstable_cache as Next answers in a request: a stale entry is handed out once while a new one is fetched; an error is never kept. */
const cache = vi.hoisted(() => new Map<string, { at: number; value: unknown }>());
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({
  unstable_cache: (fn: (...args: unknown[]) => Promise<unknown>, _key: string[], { revalidate }: { revalidate: number }) => async (...args: unknown[]) => {
    const key = JSON.stringify(args);
    const had = cache.get(key);
    const renew = async () => {
      const value = await fn(...args);
      cache.set(key, { at: Date.now(), value });
      return value;
    };
    if (!had) return renew();
    if (Date.now() - had.at > revalidate * 1000) void renew().catch(() => {});
    return had.value;
  },
}));
const FILES = ["one", "two"].map((f) => `gifts/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/${f}.webp`);
vi.mock("@/lib/supabase/admin", () => ({
  getSupabaseAdminClient: () => ({
    rpc: async () => ({ data: { id: "a", shortId: "s", templateSlug: "bouquet", status: "live", data: { photos: FILES.map((url) => ({ id: url, url })) } }, error: null }),
    storage: { from: () => ({ createSignedUrls: sign }) },
  }),
}));
const { fetchPublicGift } = await import("@/lib/gift/public");
const shown = async () => (await fetchPublicGift("s"))!.data!.photos.map((p) => p.url);

const DAY = 86_400_000;
const fine = async (keys: string[]) => ({ data: keys.map((key) => ({ signedUrl: `https://x/${key}?made=${Date.now() / DAY}` })), error: null });
const down = async () => ({ data: null, error: { message: "timeout" } });

beforeEach(() => {
  cache.clear();
  sign.mockReset().mockImplementation(fine);
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(0);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("a gift's links", () => {
  it("are made once and kept", async () => {
    const first = await shown();
    expect(first[0]).toContain("one.webp?made=0");
    vi.setSystemTime(5 * DAY);
    expect(await shown()).toEqual(first);
    expect(sign).toHaveBeenCalledTimes(1);
  });

  it("come back as soon as Storage does", async () => {
    sign.mockImplementation(down);
    expect(await shown()).toEqual(FILES);
    sign.mockImplementation(fine);
    expect((await shown()).every((url) => url.startsWith("https://"))).toBe(true);
  });

  it("don't feel a single hiccup", async () => {
    sign.mockImplementationOnce(down);
    expect((await shown()).every((url) => url.startsWith("https://"))).toBe(true);
  });

  it("are all shown but one when one file is missing, and that isn't kept", async () => {
    sign.mockImplementation(async () => ({ data: [{ signedUrl: "https://x/one" }, { signedUrl: null, error: "Object not found" }], error: null }));
    expect(await shown()).toEqual(["https://x/one", FILES[1]]);
    sign.mockImplementation(fine);
    expect((await shown())[1]).toMatch(/^https/);
  });

  it("never run out on a gift opened again weeks later", async () => {
    await shown();
    vi.setSystemTime(20 * DAY);
    for (const url of await shown()) expect(url).toContain("made=20");
  });
});
