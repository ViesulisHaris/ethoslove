/**
 * A gift taken down over a copyright notice (docs/COPYRIGHT.md): its status is set to "archived" by hand.
 * Its owner still knows its id, and an editor left open still holds it: none of the owner's own actions
 * may put it, or a copy of it, back out.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { demoData } from "@/templates/bouquet/demo-data";
import { FakeDb } from "./helpers/fake-db";

const world = vi.hoisted(() => ({ user: null as { id: string; email: string; app_metadata: object } | null, client: null as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("next/server", async (original) => ({ ...(await original<typeof import("next/server")>()), after: () => {} }));
vi.mock("next/cache", () => ({ revalidatePath: () => {}, unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", () => ({ getSupabaseServerClient: async () => world.client, bearerToken: async () => null }));
vi.mock("@/lib/supabase/admin", () => ({ getSupabaseAdminClient: () => world.client }));
vi.mock("@/lib/supabase/configured", () => ({ SUPABASE_CONFIGURED: true }));
vi.mock("@/lib/auth/get-user", () => ({ getCurrentUser: async () => world.user }));
vi.mock("@/lib/email/notify", () => ({ notifyPublished: async () => {}, sendGroupSigned: async () => true }));

const { duplicateGift, loadGiftForEdit, publishGift, saveDraft } = await import("@/app/actions/gift");

const OWNER = "11111111-1111-4111-8111-111111111111";
const GIFT = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const data = { ...demoData.en, recipientName: "Leo", senderName: "Mia", message: "For you.", photos: [], music: undefined };
let fake: FakeDb;

const seed = (status: string) => {
  fake = new FakeDb({
    gifts: [{ id: GIFT, short_id: "old234ab", user_id: OWNER, template_slug: "bouquet", status, locale: "en", unlock_at: null, password_hash: null, watermark: false, published_at: "2026-12-24T20:00:00.000Z", created_at: "2026-12-24T19:00:00.000Z", data }],
    template_unlocks: [{ id: "u1", user_id: OWNER, template_slug: "bouquet", purchase_id: null }],
  });
  world.client = { from: (table: string) => fake.db.from(table as never), rpc: async (name: string, args: Record<string, unknown>) => fake.rpc(name, args) };
};

beforeEach(() => {
  world.user = { id: OWNER, email: "mia@example.test", app_metadata: {} };
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

describe("a gift that was taken down", () => {
  it("can't be opened, saved, published or copied by its owner, and stays as it was", async () => {
    seed("archived");
    const before = structuredClone(fake.rows("gifts"));
    const gone = { ok: false, error: "not_found" };
    expect(await loadGiftForEdit(GIFT)).toEqual(gone);
    expect(await saveDraft({ giftId: GIFT, data: { ...data, message: "Changed." } })).toEqual(gone);
    expect(await publishGift({ giftId: GIFT, data })).toMatchObject(gone);
    expect(await duplicateGift(GIFT)).toEqual(gone);
    expect(fake.rows("gifts")).toEqual(before);
  });

  it("is the only kind refused: the same gift live can be opened and published", async () => {
    seed("live");
    expect((await loadGiftForEdit(GIFT)).ok).toBe(true);
    expect((await publishGift({ giftId: GIFT, data })).ok).toBe(true);
  });
});
