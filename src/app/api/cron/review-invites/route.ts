import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { isConfigured } from "@/lib/env";
import { linkSecret } from "@/lib/lifecycle/links";
import { sendReviewInvite } from "@/lib/email/notify";
import { reviewTableThere, sendReviewInvites, supabaseReviewInviteStore } from "@/lib/lifecycle/review-invite";
import { reviewInvitesOn } from "@/lib/lifecycle/review-flag";

export const runtime = "nodejs";
export const maxDuration = 60;

/** Stop starting new emails well inside maxDuration. */
const BUDGET_MS = 45_000;
/** Resend's default limit is two requests a second per team; one email at a time, spaced, stays under it. */
const SEND_GAP_MS = 500;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Every hour at :50: a day after a buyer's gift went out, Trustpilot is told about them, once per
 * account ever, and sends its own invitation to review Ethos (lib/lifecycle/review-invite.ts).
 * Switched off unless REVIEW_INVITE_EMAILS=on and TRUSTPILOT_AFS_EMAIL is set (review-flag.ts): then
 * it reads nothing and sends nothing. Without migration 0028 it answers `skipped: "no_table"`.
 */
export async function GET(request: NextRequest) {
  // Fail closed: without a configured secret nobody can trigger the cron.
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!reviewInvitesOn()) return NextResponse.json({ ok: true, skipped: "off" });
  const admin = getSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  if (!(await reviewTableThere(admin))) return NextResponse.json({ ok: true, skipped: "no_table" });
  // Nothing would be sent, and every claim would only be given back.
  if (!isConfigured.resend || !linkSecret()) return NextResponse.json({ ok: true, skipped: "email_not_configured" });

  const started = Date.now();
  try {
    const result = await sendReviewInvites({
      store: supabaseReviewInviteStore(admin),
      on: true,
      send: sendReviewInvite,
      now: started,
      inTime: () => Date.now() - started < BUDGET_MS,
      pause: () => sleep(SEND_GAP_MS),
    });
    if (result.sent || result.failed || result.deferred) console.info("[cron/review-invites]", JSON.stringify(result));
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    console.error("[cron/review-invites] failed", (e as Error).message);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
