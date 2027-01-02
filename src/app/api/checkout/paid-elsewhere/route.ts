import { NextResponse, type NextRequest } from "next/server";
import * as z from "zod";
import { getCurrentUser } from "@/lib/auth/get-user";
import { paidElsewhere } from "@/lib/commerce/paid-elsewhere";
import { PAID_HERE_MAX } from "@/lib/editor/paid-here";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request-ip";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getManifest } from "@/templates/manifests";

export const runtime = "nodejs";
export const maxDuration = 10;

/**
 * POST /api/checkout/paid-elsewhere { purchases, slug }: has a payment made in this browser put this
 * template on an account other than the one signed in? Asked by the send screen before anyone pays
 * for it again (components/editor/paid-elsewhere.tsx). The answer is the address, masked, and what
 * that account holds: never the address itself, nor whose it is. A purchase's number is random, so
 * there is nothing to guess with; the limit is for the database's sake.
 */
const input = z.object({ purchases: z.array(z.uuid()).min(1).max(PAID_HERE_MAX), slug: z.string().max(60) });
const NO_STORE = { headers: { "cache-control": "private, no-store" } };

export async function POST(request: NextRequest) {
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !getManifest(parsed.data.slug)) return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  if (!(await rateLimit(`paid-elsewhere:${clientIp(request.headers)}`, { limit: 60, windowSeconds: 600 }))) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const admin = getSupabaseAdminClient();
  if (!admin) return NextResponse.json({ paid: null }, NO_STORE);
  const user = await getCurrentUser();
  const paid = await paidElsewhere(admin, { ...parsed.data, userId: user?.id ?? null });
  if (paid) console.info("[paid-elsewhere]", parsed.data.slug, user ? "signed in" : "guest");
  return NextResponse.json({ paid }, NO_STORE);
}
