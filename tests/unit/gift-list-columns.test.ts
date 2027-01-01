/**
 * What the gift reads ask the database for (lib/gift/dashboard.ts, lib/gift/public.ts): "My gifts" is
 * sent to the browser whole, so it holds what its cards show and never a gift's contents or its
 * password's hash; and the link preview reads a few words of a gift, not all of it.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

type Answer = { data: unknown; error: null };
const state = vi.hoisted(() => ({ rows: {} as Record<string, unknown>, asked: [] as { table: string; columns: string }[], signed: [] as string[] }));

/** Any chain of filters, answered with the table's rows (or its one row). */
function table(name: string) {
  const answer: Answer = { data: state.rows[name] ?? null, error: null };
  const query: Record<string, unknown> = { then: (done: (a: Answer) => unknown) => Promise.resolve(answer).then(done) };
  for (const step of ["eq", "neq", "in", "order", "limit", "single", "maybeSingle"]) query[step] = () => query;
  query.select = (columns: string) => (state.asked.push({ table: name, columns }), query);
  return query;
}
const client = {
  from: table,
  storage: { from: () => ({ createSignedUrls: async (keys: string[]) => (state.signed.push(...keys), { data: keys.map((key) => ({ signedUrl: `signed:${key}` })) }) }) },
};

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", () => ({ getSupabaseServerClient: async () => client }));
vi.mock("@/lib/supabase/admin", () => ({ getSupabaseAdminClient: () => client }));
const { getGiftDetail, listMyGifts } = await import("@/lib/gift/dashboard");
const { fetchPublicGiftMeta } = await import("@/lib/gift/public");

const columnsOf = (name: string) => state.asked.filter((q) => q.table === name).flatMap((q) => q.columns.split(",").map((c) => c.trim()));
const listed = { id: "g1", short_id: "abc", template_slug: "bloom", status: "live", locale: "en", created_at: "c", updated_at: "u", published_at: "p", unlock_at: null };

beforeEach(() => {
  state.rows = {};
  state.asked = [];
  state.signed = [];
});

describe("My gifts", () => {
  it("asks for what its cards show: never the contents, never the password's hash", async () => {
    await listMyGifts("u1");
    expect(columnsOf("gifts")).toContain("title:data->>title");
    for (const column of ["*", "data", "password_hash"]) expect(columnsOf("gifts")).not.toContain(column);
  });

  it("gives each card its title, name, stats and first photo, signed only when it is one of ours", async () => {
    state.rows = {
      gifts: [
        { ...listed, title: "For Leo", recipient_name: "Leo", first_photo: "gifts/g1/a.webp" },
        { ...listed, id: "g2", title: null, recipient_name: null, first_photo: "/demo/photos/1.webp" },
        { ...listed, id: "g3", title: null, recipient_name: null, first_photo: null },
      ],
      gift_stats: [{ gift_id: "g1", opens: 3, unique_viewers: 2, avg_watch_pct: 80, reactions: 1, last_opened_at: "o" }],
    };
    const none = { opens: 0, uniqueViewers: 0, avgWatchPct: 0, reactions: 0, lastOpenedAt: null };
    expect(await listMyGifts("u1")).toEqual([
      { ...listed, title: "For Leo", recipientName: "Leo", thumbnail: "signed:g1/a.webp", stats: { opens: 3, uniqueViewers: 2, avgWatchPct: 80, reactions: 1, lastOpenedAt: "o" } },
      { ...listed, id: "g2", title: "", recipientName: "", thumbnail: "/demo/photos/1.webp", stats: none },
      { ...listed, id: "g3", title: "", recipientName: "", thumbnail: null, stats: none },
    ]);
    expect(state.signed).toEqual(["g1/a.webp"]);
  });

  it("a gift's own page is nothing at all when the gift isn't the reader's, whatever else was read beside it", async () => {
    state.rows = { gifts: null, reactions: [{ id: "r1", audio_path: "reactions/g1/a.webm" }], gift_views: [{ opened_at: "o" }] };
    expect(await getGiftDetail("u2", "g1")).toBeNull();
    expect(state.signed).toEqual([]);
  });
});

describe("the link preview", () => {
  it("reads only the words it shows, and no title of a gift with a password", async () => {
    const row = { locale: "es", password_hash: null, recipient_name: "Leo", sender_name: "Ana", title: "Para ti", template_slug: "bloom", look: "rose" };
    state.rows = { gifts: row };
    expect(await fetchPublicGiftMeta("abc")).toEqual({ locale: "es", recipientName: "Leo", senderName: "Ana", title: "Para ti", templateSlug: "bloom", look: "rose" });
    expect(columnsOf("gifts")).not.toContain("data");
    state.rows = { gifts: { ...row, password_hash: "hash" } };
    expect(await fetchPublicGiftMeta("def")).toMatchObject({ title: null, recipientName: "Leo" });
  });
});
