/**
 * The switch for the request for a review on Trustpilot (lib/lifecycle/review-invite.ts). It ships
 * switched off. No imports: the privacy page, the cron and the tests read it.
 *
 * Two values turn it on, both server only:
 *   REVIEW_INVITE_EMAILS=on
 *   TRUSTPILOT_AFS_EMAIL=<the business's own Trustpilot address>, from Trustpilot Business under
 *     Get reviews > Invitation methods > Email invitations. It is a secret of a kind: anyone who has
 *     it can make Trustpilot send invitations in the site's name, so it is never written in the code.
 * With both, the hourly job tells Trustpilot about buyers and the privacy policy describes it
 * (content/legal.ts REVIEW_LEGAL). With either missing or wrong, the job reads nothing and sends
 * nothing, and the policy says nothing of a request nobody gets.
 */
type Env = Record<string, string | undefined>;

/** The address Trustpilot gave the business, or null when it isn't set or isn't one of Trustpilot's. */
export function trustpilotAddress(env: Env = process.env): string | null {
  const value = env.TRUSTPILOT_AFS_EMAIL?.trim().toLowerCase() ?? "";
  if (value.length > 120 || !value.endsWith("@invite.trustpilot.com")) return null;
  const local = value.slice(0, -"@invite.trustpilot.com".length);
  return local.length > 0 && !/[\s@,;<>]/.test(local) ? value : null;
}

export const reviewInvitesOn = (env: Env = process.env): boolean => env.REVIEW_INVITE_EMAILS === "on" && trustpilotAddress(env) !== null;
