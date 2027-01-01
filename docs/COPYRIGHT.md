# Copyright notices (DMCA)

The public page is `/legal/copyright` (`COPYRIGHT_DOCS` in `src/content/legal.ts`), linked from the footer
and from section 13 of the terms. US law (17 U.S.C. § 512) limits what a site owes for what its users
upload, but only if the site does all of the following. Not legal advice.

## Once: designate the agent ($6, lasts three years)

1. Sign in at https://dmca.copyright.gov/dmca/login.html with a Login.gov account (free) and designate an agent.
   - Service provider: SIA "MIGLAI", with its street address (a P.O. box is refused), phone and email.
   - Alternate names: Ethos, Ethos Love, TryEthos, tryethos.io.
   - Agent: a title is allowed, "Copyright Agent", with an address, phone and email.
2. Put the same phone number in `COPYRIGHT_AGENT.phone` (`src/content/legal.ts`). The law wants name, address,
   phone and email on the site, the same as in the directory; the page prints no phone line until then.
3. Renew within three years, or the protection lapses. The Office emails reminders. A changed address,
   phone or email has to be changed in both places.

The designation doesn't cover what was uploaded before it was made.

## When a notice comes in (do it the same day)

1. **Check it is complete**: the work, the link, contact details, the two statements, a signature
   (section 2 of the page). If something is missing, write back and ask.
2. **Take the gift down.** In Supabase, Table editor → `gifts`, find the row by `short_id` (the last part of the
   link), note its `status`, then set `status` to `archived`. Its link stops opening, it leaves the sender's
   dashboard, and they can't edit, publish or copy it (`TAKEN_DOWN` in `src/app/actions/gift.ts`). The row
   and its files are kept, so it can be put back. Don't set it to `draft`: drafts can be sent again.
   - Someone who already opened the gift may hold a direct link to a file for up to 7 days. To cut that off at
     once, download a copy of the file first, then delete it from the `gifts` bucket.
3. **Tell both sides**: the person who complained that it's down, and the sender what was removed, why, and
   how to answer (link the page), with the notice attached.
4. **Keep a record**: date, sender's account, link, the notice. This is what the repeat-infringer rule is
   judged on.

## When a counter-notice comes in

1. Check it has what section 4 of the page asks for.
2. Send it to the person who complained, and say the gift goes back in 10 business days.
3. If they don't say they have filed a court action, set `status` back to what it was, no sooner than 10 and no later than 14
   business days after the counter-notice arrived.

## Repeat infringers

The page and the terms say these accounts are closed, and the law only protects a site that really does it. A
working rule: three notices that stood, or one plainly deliberate case. Close it in Supabase → Authentication →
Users → Ban user, after archiving the gifts concerned.
