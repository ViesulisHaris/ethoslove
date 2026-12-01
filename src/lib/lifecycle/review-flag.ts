/**
 * The switch for the email that asks for a review on Trustpilot (lib/lifecycle/review-invite.ts). It
 * ships switched off. No imports: the privacy page, the cron and the tests read it.
 *
 * REVIEW_INVITE_EMAILS=on (server only): the hourly job sends it, and the privacy policy describes it
 * (content/legal.ts REVIEW_LEGAL). Anything else, or unset: the job reads nothing and sends nothing,
 * and the policy says nothing of an email nobody gets.
 */
export const reviewInvitesOn = (env: Record<string, string | undefined> = process.env): boolean => env.REVIEW_INVITE_EMAILS === "on";
