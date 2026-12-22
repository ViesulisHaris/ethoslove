# Deploying to Vercel

The repo is connected to Vercel; every push to `main` deploys. What the deployment still
needs from you is configuration, not code.

## 1. Environment variables (Vercel → Project → Settings → Environment Variables)

Fastest route: keep a gitignored `.env.vercel` with the real values (the repo ignores it) and
use **Import .env** on that page; tick Production and Preview. Otherwise copy these from
`.env.local`, for **Production** and **Preview**:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://<your-domain>`. Optional on Vercel: the code falls back to the project's production domain |
| `NEXT_PUBLIC_SUPABASE_URL` | from Supabase → Project settings → API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | same page |
| `SUPABASE_SERVICE_ROLE_KEY` | same page, server only |
| `STRIPE_SECRET_KEY` | Stripe → Developers → API keys (test key first, live key when you go live). Products must be in the same mode as the key: `node scripts/stripe-create-test-products.mjs` creates the test-mode set |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | same page |
| `STRIPE_PRODUCT_*` | optional: `prod_…` ids that checkout files its lines under, for reporting. The amount always comes from `src/lib/pricing/products.ts` (docs/STRIPE.md) |
| `STRIPE_AUTOMATIC_TAX` | `true` in production (Stripe Tax must be set up first) |
| `STRIPE_WEBHOOK_SECRET` | after step 3 |
| `RESEND_API_KEY` | Resend → API keys (emails are skipped and logged until this exists) |
| `CRON_SECRET` | any long random string; protects every `/api/cron/*` route |
| `MONTHLY_IDEA_EMAILS` | leave unset (off) until migration `0022_monthly_ideas.sql` is applied and the Terms and privacy text are approved. `optin`, `buyers` or `all`: who gets one gift idea a month for a year after their last gift (`src/lib/lifecycle/monthly-idea.ts`); `all` also puts the Terms box on a free gift's send screen. Vercel reads a changed value only from the next deployment: after changing it, Redeploy the latest production deployment (no code change needed) |
| `DATE_LETTER` | leave unset (off). `on` shows the date letter's box and sends the letter on Thursdays (`src/lib/lifecycle/date-letter.ts`); needs migration `0027_date_letter.sql`; takes effect on the next deploy (the pages with the box are static): after changing it, Redeploy the latest production deployment |
| `MONTHLY_IDEA_PAUSE_UNTIL` | optional `YYYY-MM-DD`: the monthly idea's cron sends nothing before that day. Like every variable, it takes effect on the next deployment, so set it and Redeploy (for example straight after a Mailchimp send) |
| `VIEWER_HASH_SECRET` | long random string that signs email links (reminder removal, unsubscribe) and seals the free-reply token in a gift's "send one back" link. The service key is used when it's unset, but then rotating that key voids every open reply link, so set it |
| `GROUP_GIFTS_ENABLED` | leave unset: group cards stay off. `true` turns them on only once a gallery template is made for them and migration `0023_group_gifts.sql` is applied; the order is in docs/GROUP.md, "Going live". Unset, every `/api/group/*` route and `/c/<token>` is a 404 and nothing reads the group tables |
| `GIFT_PAIR_ENABLED` | leave unset until migration `0024_gift_credits.sql` is applied. `true` puts "two more gifts" (€7.99 / $8.99 / £6.99) on the share screen of a gift just paid for and lets checkout sell it. `preview` does the same for the signed-in accounts whose e-mail is in `GIFT_PAIR_PREVIEW_EMAILS` and for nobody else: everyone else gets exactly what they get with it unset. Without the migration it stays off whatever this says (no card, checkout answers `not_on_sale`). `STRIPE_PRODUCT_PAIR` is optional like the other product ids: when set, English buyers see that Product's description on Stripe's page instead of the line's own |
| `GIFT_PAIR_PREVIEW_EMAILS` | read only while `GIFT_PAIR_ENABLED=preview`: the accounts' e-mails, separated by commas (case and spaces don't matter). Server-side only; never give it a `NEXT_PUBLIC_` name |
| `REGIONAL_PRICE_COUNTRIES` | leave unset: everyone pays the usual price. A list such as `PH,PK,ID` gives visitors in those countries a lower price for one gift on the editor's pay sheet (`src/lib/pricing/regional.ts`): €4.99 in IN PH PK ID BD EG ZA DZ CO BR AR, €6.99 ("Make it special" €5.49) in MX KE MY PE CL JM; anything else is ignored. The country of the connection and the device's time zone have to agree, so a VPN alone doesn't get it. The Terms and the privacy policy describe it only while it is set, so set it and Redeploy. After a sale the logs say `[regional] price=PH card=PH same` (or `other`): many `other` lines mean people elsewhere are using it |
| `GIFT_CARDS_ENABLED` | leave unset: gift cards stay off sale until VAT on vouchers is settled. `true` shows the card on `/pricing` and lets checkout sell it; `/redeem` works either way |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | recommended (free tier): rate limits and "one recovery email per address a week" only hold across serverless instances with it |
| `NEXT_PUBLIC_PRICE_CURRENCIES` | unset: euros for everyone, as today. `eur,usd,gbp` (the owners' call, docs/marketing/LOCAL-PRICES.md): dollars in the US, pounds in the UK, euros everywhere else; each page is built once per currency and the terms say so. Inlined at build, so a change needs a redeploy |
| `STAY22_AID` | optional. Leave unset until a Stay22 account exists: the links in a trip's "Places to stay" row are then Booking.com's own search, unpaid and not marked sponsored. Set, they go through Stay22 with this id, are marked sponsored and carry the commission line (`src/lib/trips/stay.ts`). The day it is set, the privacy text's two partner paragraphs (`src/content/legal.ts`, 'Affiliate links' and 'Partner links') must name stays and Stay22, and `LEGAL_UPDATED` moves. Read when the trip pages are built, so a change needs a redeploy |
| `REVENUECAT_SECRET_API_KEY` | the iPhone app's In-App Purchases: RevenueCat → Project → API keys → a **v1 secret** key (`sk_…`), server only. Lets `POST /api/app/purchases/sync` ask RevenueCat what a user bought (restores, a webhook that hasn't arrived). Unset: sync with `pull` answers 503 `not_configured`, and a credit only applies once the webhook has recorded it |
| `REVENUECAT_WEBHOOK_AUTH` | the exact Authorization value set on RevenueCat's webhook (step 7), e.g. `Bearer <long random string>`. Unset: the webhook answers 503 |

Google sign-in is always shown in the UI when Supabase is configured (magic link stays
available too). Apple is not offered for now.

Redeploy after adding them (Deployments → ⋯ → Redeploy).

## 2. Supabase URLs for the deployed domain

Authentication → URL configuration:

- Site URL: `https://<your-domain>`
- Redirect URLs (include wildcards so `?next=` fallbacks and local/prod both work):
  - `https://<your-domain>/auth/callback`
  - `https://<your-domain>/auth/confirm`
  - `https://<your-domain>/**`
  - `http://localhost:3000/auth/callback`
  - `http://localhost:3000/**`
  (keep the localhost ones for development)

## 3. Stripe webhook

Developers → Webhooks → Add endpoint → `https://<your-domain>/api/stripe/webhook` with the
events `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
`checkout.session.expired`, `charge.refunded`, `charge.dispute.created` and `charge.dispute.closed`. Paste the signing
secret into `STRIPE_WEBHOOK_SECRET` and redeploy. Full detail in `docs/STRIPE.md`; the launch
checklist is `docs/LAUNCH.md`.

Also set Settings → Business → Public details → **Terms of service URL** (docs/STRIPE.md §7).
Checkout asks every buyer to tick the withdrawal box, and Stripe refuses that box on an account
without the URL: checkout then falls back to a notice above the pay button (logged as `CHECKOUT
WITHOUT THE WITHDRAWAL TICKBOX`), and those buyers keep their 14-day right to cancel.

## 4. Cron

`vercel.json` schedules three daily jobs: `/api/cron/passes` (`0 6 * * *`: Ethos for Two renewal
emails and ended passes), `/api/cron/reminders` (`0 7 * * *`: "remind me next year") and
`/api/cron/unlock` (`0 8 * * *`). Once a day is the most the **Hobby** plan allows; a more frequent schedule makes every deployment fail instantly with a
link to Vercel's cron pricing page. Scheduled gifts don't depend on it: the recipient page
flips a gift to live (and emails you) the first time it is opened after its unlock time. On
Pro you can change the schedule to `*/5 * * * *`. Vercel sends `Authorization: Bearer
$CRON_SECRET` automatically once the variable exists.

## 5. Smoke test on the live URL

1. Sign in with a magic link (real inbox).
2. Create a gift from a free template, publish, open the link in a private window.
3. Pricing → Everything → pay with `4242 4242 4242 4242` (test keys) → publish a premium template.
4. Check the dashboard shows the open and any reaction you leave.

## 6. Going live with real payments

See `docs/STRIPE.md` → "Going live": the live keys, the live webhook secret, any live
`STRIPE_PRODUCT_*` ids, and a redeploy. Nothing in the code changes.

## 7. The iPhone app (App Store purchases, universal links)

The app is a separate project (`~/Developer/Ethos`); its contract with this site is that repo's
`docs/ARCHITECTURE.md`. What the site needs for it:

1. **Migration `supabase/migrations/0013_app_store.sql`**: four nullable columns on `purchases`
   (`store`, `store_product_id`, `store_transaction_id`, `store_environment`) and a unique index on
   `(store, store_transaction_id)`. Additive and safe to run twice, like 0009. Run it before the
   RevenueCat webhook is switched on: recording an App Store purchase needs the columns.
2. **RevenueCat**: products `xyz.secuora.ethos.template`, `.special`, `.everything`, `.fortwo`,
   `.pack.deep`, `.pack.distance`, `.pack.spicy` (`src/lib/commerce/app-store-products.ts` maps each
   to the website product it stands for). Restore behaviour **Keep with original App User ID**, so a
   restore under another account never moves a purchase (the site never moves one either). Webhook
   URL `https://<your-domain>/api/revenuecat/webhook`, with the Authorization header value you put in
   `REVENUECAT_WEBHOOK_AUTH`. Our database stays the truth for what someone owns; RevenueCat's own
   entitlements aren't read.
3. **Universal links**: `https://<your-domain>/.well-known/apple-app-site-association` is served from
   `public/.well-known/` as JSON (`next.config.ts`). It names the app as `6STLVMDPXB.xyz.secuora.ethos`
   and claims `/plan`, `/for-two/join`, `/trips/*` and `/templates/*` (and their `/es` twins), never
   `/g/*`. The App ID needs the Associated Domains capability with `applinks:<your-domain>`.

### Release blockers for the app

- **Sign in with Apple token revocation on account deletion.** Apple requires an app that offers
  Sign in with Apple to revoke the user's Apple tokens when they delete their account.
  `POST /api/app/account/delete` deletes everything on our side (`src/lib/auth/delete-account.ts`),
  but revoking with Apple (`https://appleid.apple.com/auth/revoke`) needs the Sign in with Apple
  private key (a `.p8` for the Services ID / the app's bundle id), which the site doesn't have yet.
  Add it, revoke in that route, and only then ship the app with Sign in with Apple.
