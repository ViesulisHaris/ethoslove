/**
 * 2 Jan 2027: a guest paid, and the success page said "We couldn't confirm that". It looks the buyer up,
 * finds nobody, and looks again when the webhook made the account first; while a page is drawn, React
 * answered that second look with the first one's "nobody". A request with a signal of its own is never
 * answered from there (next/dist/server/lib/dedupe-fetch.js).
 */
import { afterEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/env", () => ({ env: { supabaseUrl: "https://db.test", supabaseServiceRoleKey: "k" }, isConfigured: { supabaseAdmin: true } }));
afterEach(() => vi.unstubAllGlobals());

it("the server's own database reads are never answered with an earlier one's answer", async () => {
  const fetched = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => (void input, void init, new Response("[]", { headers: { "content-type": "application/json" } })));
  vi.stubGlobal("fetch", fetched);
  const { getSupabaseAdminClient } = await import("@/lib/supabase/admin");
  const admin = getSupabaseAdminClient()!;
  await admin.from("profiles").select("id").eq("email", "a@b.c").maybeSingle();
  await admin.from("profiles").select("id").eq("email", "a@b.c").maybeSingle();
  expect(fetched).toHaveBeenCalledTimes(2);
  for (const [, init] of fetched.mock.calls) expect(init?.signal).toBeInstanceOf(AbortSignal);
});
