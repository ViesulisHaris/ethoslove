import { NextResponse, type NextRequest } from "next/server";
import * as z from "zod";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request-ip";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { activeCreatorCode, creatorRef } from "@/lib/commerce/creators";
import { CREATOR_DISCOUNT_PCT } from "@/lib/commerce/creator-price";

export const runtime = "nodejs";
export const maxDuration = 10;

const input = z.object({ code: z.string().max(40) });

/**
 * Checks a creator code typed on the pay sheet, so the sheet can show the lower price before the
 * buyer pays. Checkout checks it again on its own (it travels there as the ref this returns), so this
 * only ever changes what is shown. Rate limited per address, which keeps codes from being guessed.
 * → { code, ref, discountPct } | { error: "rate_limited" | "invalid_input" | "not_found" | "not_configured" }
 */
export async function POST(request: NextRequest) {
  if (!(await rateLimit(`creator-code:${clientIp(request.headers)}`, { limit: 20, windowSeconds: 600 })))
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  const admin = getSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const code = await activeCreatorCode(admin, parsed.data.code);
  if (!code) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ code, ref: creatorRef(code), discountPct: CREATOR_DISCOUNT_PCT });
}
