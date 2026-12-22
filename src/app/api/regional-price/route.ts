import { NextResponse, type NextRequest } from "next/server";
import { regionalAmounts, regionalCountryFor } from "@/lib/pricing/regional";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request-ip";

export const runtime = "nodejs";
export const maxDuration = 10;

/**
 * GET /api/regional-price?tz=Asia/Manila: whether this visitor's pay sheet shows the regional price
 * (lib/pricing/regional.ts). Asked only by a device whose time zone is in one of its countries, and
 * checked again by checkout, which charges it. Nothing about the visitor is kept.
 */
export async function GET(request: NextRequest) {
  const headers = { "cache-control": "no-store" };
  const none = NextResponse.json({ active: false }, { headers });
  const country = regionalCountryFor(request.headers, request.nextUrl.searchParams.get("tz"));
  if (!country) return none;
  if (!(await rateLimit(`regional:${clientIp(request.headers)}`, { limit: 60, windowSeconds: 600 }))) return none;
  return NextResponse.json({ active: true, amounts: regionalAmounts(country) }, { headers });
}
