-- The review invite: a day after someone's gift goes out, one email asks them for a review of Ethos
-- on Trustpilot, once per account, ever (src/lib/lifecycle/review-invite.ts, src/emails/review.tsx).
-- Additive: one new table; nothing the live site reads is touched. Until it exists the job sends
-- nothing (it answers skipped: "no_table").
--
-- review_invites: one row per account that has been asked.
--   user_id     the account. Its primary key is the once-only claim: the job writes the row before
--               the email goes, and deletes it again when the email couldn't be sent.
--   gift_id     the gift it followed. No foreign key: deleting that gift doesn't make the account
--               askable again.
--   invited_at  when it was asked.
-- Deleting the account deletes the row (on delete cascade from profiles).
--
-- The server's alone: row-level security with no policy, and nothing for anon or authenticated.
--
-- Safe to run again.

set local lock_timeout = '5s';

create table if not exists public.review_invites (
  user_id    uuid primary key references public.profiles (id) on delete cascade,
  gift_id    uuid,
  invited_at timestamptz not null default now()
);

alter table public.review_invites enable row level security;
revoke all on public.review_invites from public, anon, authenticated;
