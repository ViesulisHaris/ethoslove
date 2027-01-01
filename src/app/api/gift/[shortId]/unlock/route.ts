import { NextResponse, type NextRequest } from "next/server";
import * as z from "zod";
import { fetchPublicGift, passwordCookieName } from "@/lib/gift/public";
import { passwordTries } from "@/lib/gift/password-tries";
import { seal } from "@/lib/crypto";
import { isShortId } from "@/lib/gift/short-id";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request-ip";

export const runtime = "nodejs";
export const maxDuration = 10;

const input = z.object({ password: z.string().min(1).max(64) });

/** Verifies a gift password and stores it (encrypted) in an HttpOnly cookie for this gift. */
export async function POST(request: NextRequest, ctx: RouteContext<"/api/gift/[shortId]/unlock">) {
  const { shortId } = await ctx.params;
  if (!isShortId(shortId)) return NextResponse.json({ ok: false }, { status: 404 });
  const ip = clientIp(request.headers);
  if (!(await rateLimit(`unlock:${ip}:${shortId}`, { limit: 10, windowSeconds: 600 }))) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });

  const [asTyped, ...others] = passwordTries(parsed.data.password);
  if (!asTyped) return NextResponse.json({ ok: false }, { status: 400 });
  const gift = await fetchPublicGift(shortId, asTyped);
  if (!gift) return NextResponse.json({ ok: false }, { status: 404 });
  let right = gift.passwordOk ? asTyped : null;
  let unanswered = false;
  // One after the other: each costs the database a slow hash, on purpose.
  for (const other of right === null ? others : []) {
    const answer = await fetchPublicGift(shortId, other);
    if (answer?.passwordOk) right = other;
    if (right !== null) break;
    unanswered ||= answer === null;
  }
  // One that got no answer may have been the right one: not called wrong.
  if (right === null && unanswered) return NextResponse.json({ ok: false }, { status: 503 });
  if (right === null) return NextResponse.json({ ok: false, error: "wrong_password" }, { status: 401 });

  // The one that opened it, however it was typed: the gift's page asks again with what is in here.
  const res = NextResponse.json({ ok: true });
  res.cookies.set(passwordCookieName(shortId), await seal(right), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: `/g/${shortId}`,
    maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}
