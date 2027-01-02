import "server-only";

import { createClient } from "@supabase/supabase-js";
import { env, isConfigured } from "@/lib/env";
import type { Database } from "./types";

/**
 * Every read goes to the database. While a page is being drawn React answers a second identical GET
 * with the first one's answer, and a purchase reads the same row before and after something else may
 * have written it: a buyer whose account the webhook had made in between was told "We couldn't
 * confirm that", with the money taken. A signal of its own is how a request opts out of that.
 */
const fetchAfresh: typeof fetch = (input, init) => fetch(input, { ...init, signal: init?.signal ?? new AbortController().signal });

let admin: ReturnType<typeof createClient<Database>> | null = null;

/**
 * Service-role client. Bypasses RLS. Only use in trusted server code paths
 * (webhooks, public gift RPC wrappers, scheduled jobs). Never import from a client component.
 */
export function getSupabaseAdminClient() {
  if (!isConfigured.supabaseAdmin) return null;
  if (!admin) {
    admin = createClient<Database>(env.supabaseUrl!, env.supabaseServiceRoleKey!, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: fetchAfresh },
    });
  }
  return admin;
}
