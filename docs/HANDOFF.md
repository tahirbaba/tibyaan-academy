# HANDOFF — read this first (last updated 31 Dec 2026 — LIVE is `ed26817`: growth system, form checks, cleaner Analytics, Meta pixel per page; the signup number in the profile is ready on PR #11, not live; first report with Google's numbers due Fri 1 Jan 2027, see section 11)

This file is the single source of truth for **where the work stands**. A new
Claude Code session — on any account — should read it top to bottom before
doing anything, then read `docs/working-agreement.md`.

> **This repository is PUBLIC.** Never commit secrets, tokens, user emails,
> phone numbers or database dumps. Keep this file free of them too.

The owner writes in Roman Urdu. Reply in Roman Urdu, short and plain.

---

## 1. The state in one table

| Thing | State |
|---|---|
| `main` | PRs #7 (growth system), #9 (Connect Google) and #10 (WhatsApp numbers) merged 30 Dec 2026 on the owner's word. Same code as production. |
| **Production** (tibyaanacademy.com) | runs commit **`7c8a441`** (PR #11 up to there), deployed 31 Dec 2026 about 04:55 UTC on the owner's word ("7c8a441 live karo"): `tibyaan-academy-3vnk72d1f-hire-ai-1.vercel.app`. To go back: `tibyaan-academy-nnymj6uiz-hire-ai-1.vercel.app` (`ed26817`). |
| Branch `claude/adoring-allen-8m52d3` | everything below, PR **#6** (merged 27 Dec). Last preview: `tibyaan-academy-m6is0c6hf-hire-ai-1.vercel.app` (protected; tested 24 Dec, section 2a) |
| Branch `claude/adoring-planck-qa38dk` | PR **#11**, open, not merged. Live up to `7c8a441`. **Not live:** Afghanistan back in the country list. No migration, no new setting. |
| Vercel | **no Git integration** — merging does NOT deploy. Deploys are done with the Vercel CLI (section 5). |
| Supabase captcha (Turnstile) | ON in Supabase (owner did it). Widget "always" visible. |
| Supabase SMTP | Resend, sender on tibyaanacademy.com. Reset mail works but lands in spam (DMARC missing — owner task). |

**Checked 22 Dec 2026:** production still runs `e185428`; PR #6 still open,
not merged. The Cloudflare token **expired 14 Dec**; the Supabase token now
returns "Invalid access token" (revoked or expired). Vercel access still works.
DNS could not be checked from the container (resolver blocked).

## 0. Audit follow-up is FINISHED (27 Dec 2026) — next project: AI-powered SEO

Verified end to end on the live site:
- Owner's real password reset: mail arrived in the Gmail **Inbox** (not spam)
  from noreply@tibyaanacademy.com, link on tibyaanacademy.com, reset page opened.
- `email_events` migration run by the owner on the Neon **production (Default)**
  branch (after creating branch `backup-2026-12-27`).
- Supabase: hook on, captcha on (Turnstile), min password 8, Site URL correct,
  SMTP kept as fallback, `rls_auto_enable` locked to postgres/service_role,
  26 real users (21 bots removed), `recordings` private, `course-pdfs` public by choice.
- Live: 17 key URLs 200, sitemap 280 URLs, Meta + Google verification tags,
  unsigned hook POST → 401.

Open, small, owner-side: revoke the full-access Supabase token when not needed;
Google OAuth "Submit for verification" if not yet done; decide whether to turn
on "Confirm email" (`mailer_autoconfirm` is true today — signups need no email
confirmation; the hook now makes confirmation mail work if switched on).
Later engineering: enforce the CSP after watching Report-Only reports; courses
page mobile LCP (~5.5 s); Supabase region (Tokyo) vs Vercel (iad1).

**For the SEO session — what already exists:** `src/app/sitemap.ts` (locales ×
pages + dars/blog from DB), `robots.ts`, per-locale canonicals and hreflang
(`localeMetadataAlternates` in `src/lib/site-config.ts`), JSON-LD in the root
layout, OG images, RSS `/feed.xml`, AI blog/dars generation (`src/lib/agents/`
content-agent + seo-agent, crons in `vercel.json`), redirects for old URLs.
Google Search Console + GA4 (key event `enrollment_submit`) are set up; the Dec
audit (`docs/audit-2026-12.md` items 6–8) has the baseline: ~0 organic clicks,
229 pages not indexed, 72 old URLs 404 (now redirected).

**27 Dec 2026 (later):** correct tokens arrived.
- Turnstile: Cloudflare account `348ce626…`, widget `tibyaan-academy`; allowed
  hostnames now `tibyaanacademy.com` + `vercel.app` (preview captcha works).
- **21 bot accounts deleted** from Supabase auth (47 → 26 users). Full
  backup of all 47 rows was handed to the owner as a file before deleting (not
  in the repo: it has emails). No new bots since 5 Dec — captcha works.
- `SEND_EMAIL_HOOK_SECRET` set on Vercel (Production, sensitive) and production
  redeployed from `main` (`tibyaan-academy-gkwrjncox`). Live hook tested:
  bad signature → 401, signed recovery → 200 and Resend reported **delivered**.
- **Hook ENABLED in Supabase** (27 Dec, full-access token): `hook_send_email_enabled`
  true, URI `https://tibyaanacademy.com/api/auth/email-hook`, same secret as
  Vercel. Supabase no longer sends auth mail via SMTP; our route does. Only
  `signup` and `recovery` are built — magic link / invite / email change would
  fail loudly (unused by the app). Rollback: Supabase → Auth → Hooks → disable
  Send Email (falls back to SMTP + docs/email-templates).
  Confirmed by the owner's real reset (see section 0).
- **`email_events` table does not exist in production** (runtime log:
  `relation "email_events" does not exist`, from the Resend webhook). Sends
  work, records do not. Fix = `docs/migration-phase2-email-events.sql`. The
  owner created Neon branch `backup-2026-12-27` and ran the SQL (6 statements,
  success) on the backup branch, then again on **production (Default)** — done.

**27 Dec 2026:** owner reports done: Meta domain **Verified**, DMARC TXT added
in Namecheap, Google Auth Platform branding saved (publishing status "In
production"; Google still asks to **submit for verification** in Verification
Center), GA4 key event set. `course-pdfs` are **free** → the bucket stays public
on purpose. PR #6 merged.
New tokens were saved but **both are for the wrong account**:
- Supabase token sees only a project named "seo", not `ukfvjadlonmjeugatyub`
  (403 on the Tibyaan project). Needs a token from the account/org that owns Tibyaan.
- Cloudflare token is for account `3cff1a22…` which has **no Turnstile widgets**;
  the live site key `0x4AAAAAAGi2HGwehPaQNFCl` lives in another Cloudflare account.
Until fixed: no bot deletion, no email hook, no preview captcha hostname.

**25 Dec 2026:** Meta domain-verification tag added (`src/app/layout.tsx`,
`verification.other`) and the whole branch deployed to production. Live check:
both verification tags in `<head>`, 15 key pages 200, redirects, CSP header,
bad callback → login. The owner still has to press **Verify** in Meta Business
Settings → Domains. Section 4 is now due (needs a Supabase token).

**24 Dec 2026:** all code work that needs no access or decision is finished and
tested (section 2a). The owner chose to hand over new secrets only at the very
end. Remaining work is listed in section 6 (owner) and section 4 (Claude, after
deploy + secrets).

**Next action when the owner returns:** ask what they tested; then, only on an
explicit **"production deploy karo"**, deploy the branch (section 5) and do the
post-deploy steps (section 4).

---

## 2. Done on the branch — IN PRODUCTION since 25 Dec 2026 (`de9a26c`)

All in PR #6. One concern per commit; `git log origin/main..` lists them.

- Auth callback accepts `token_hash` + `type` (recovery, signup, email,
  email_change) and validates `locale` → email links can be on our domain.
- Branded email templates in `docs/email-templates/` (apply only after deploy).
- Password strength bar (signup + reset). Signup selects show "English"/"Student".
- English share title/description for the Urdu homepage; OG card with a real photo
  (`src/assets/og/online-class.jpg`).
- Unprefixed/guessed URLs redirect instead of 404 (proxy matcher + `next.config.ts` redirects).
- 20 dashboard pages alert + rethrow on query failure (see `docs/silent-failure-sites.md`);
  notifications API/bell/page and recordings-cleanup report failures.
- Admin complaints / enrollment-requests: error state + retry.
- Dars-circle reminders sent via `sendTrackedEmail`.
- A11y: enquiry labels, video play button name, pricing switch role.
- Inngest `step` typed; lint 0 errors.
- `Content-Security-Policy-Report-Only` header (reports to Sentry). Watch reports
  a few weeks before enforcing.
- `/api/parent-alert` removed (was an open mail relay for any signed-in account; nothing called it).
- `api/progress`: admin filters are bound parameters, not spliced SQL.
- Auth callback: a failed user lookup alerts instead of sending an existing user to onboarding.
- Public pages ship only the message namespaces they use (`src/i18n/client-namespaces.ts`);
  student/teacher/admin layouts wrap a provider with all messages. Guarded by
  `scripts/check-client-namespaces.cjs` (runs as `prebuild`: a public component
  using an unlisted namespace fails the build). Compressed HTML: `/en` 58→48 KB,
  `/ur` 67→54 KB, `/en/pricing` 40→30 KB.
- Supabase **Send Email hook** at `/api/auth/email-hook` (Standard Webhooks
  signature, checked against the official library): builds the confirm/reset
  email itself (`src/lib/email/auth-emails.ts`), link on our domain, sent and
  recorded through `sendTrackedEmail`. **Inert** until switched on (section 4).
- Class recordings: bucket private; views go through 1-hour signed links
  (`signRecordingUrl` in `src/lib/r2/client.ts`). **Until deployed**, a recording
  uploaded on production would not play (none exist yet).

## 2a. Tests run on 24 Dec (preview `m6is0c6hf`, real database)

- `npm run build` (with the prebuild guard), `tsc`, eslint: pass, 0 errors.
- 24 public pages in all 5 locales: 200, no next-intl errors, no raw keys.
- Signup selects show labels; strength bar reacts; pricing switch toggles
  (`aria-checked`); 7/7 enquiry labels linked; `/ur` og:title English;
  `/en/nazra` → `/en/courses/nazra-quran`; CSP report-only header present.
- Auth callback: bad `token_hash` (recovery/signup), unknown `type`, bad
  `code`, and a URL passed as `locale` all land on `/<locale>/login`
  (`/ur/login` for a bad locale).
- Email hook: 6 signature unit tests pass; the official `standardwebhooks`
  signer verifies; route returns 401 bad signature, 422 unsupported type,
  400 missing token, and reaches the send step for a valid recovery.
- NOT testable from the container (needs secrets/login): signed-in dashboards,
  a real reset/confirm email, captcha on preview.
- Note: during testing the preview protection-bypass key was printed in the
  chat; it was **revoked and regenerated** the same day.

## 3. Done directly on live services (already in effect)

- Supabase SQL: `revoke execute on function public.rls_auto_enable() from public, anon, authenticated;` — verified, only `postgres` and `service_role` remain.
- Supabase storage: created bucket `recordings` with `public = false`, 500 MB limit.

## 4. After the next production deploy (Claude does these)

Preferred route — the **Send Email hook** (tracked, our domain):
1. Check the `email_events` table exists in production
   (`docs/migration-phase2-email-events.sql`); if not, it needs that migration
   (after a verified backup, per the working agreement) or sends still go out
   but are not recorded.
2. Supabase → Authentication → Hooks → **Send Email** → HTTPS, URL
   `https://tibyaanacademy.com/api/auth/email-hook` → Generate secret.
3. Put that secret on Vercel as `SEND_EMAIL_HOOK_SECRET` (Production), redeploy.
4. Enable the hook. Test: request a password reset for a test account; the
   mail must arrive with a tibyaanacademy.com link and a row in `email_events`.
5. If anything fails: disable the hook — Supabase falls back to SMTP at once.

Fallback route (no hook): paste `docs/email-templates/reset-password.html` and
`confirm-signup.html` in Supabase → Auth → Email Templates.

Either way: only then may "Confirm email" be turned on. Remind the owner to
merge PR #6 into `main` (merging does not deploy).

## 5. How to deploy (and what access a new session needs)

Network secrets live on the *cloud environment*, not in the repo. A new account
or new environment starts with **none** of them. Ask with `request_credential`
(never in chat):

| Host | What | Used for |
|---|---|---|
| `api.vercel.com` | Vercel token for team **hire-ai-1** (not the personal account) | deploy, `vercel curl` previews |
| `api.supabase.com` | Supabase personal access token **with write** | SQL, storage, auth config |
| `api.cloudflare.com` | token with Account → Turnstile → Edit (expires 14 Dec 2026) | Turnstile hostnames; also needs the **Account ID** (not secret, owner reads it from the dashboard) |

Deploy recipe (run from a clean worktree so local junk is not uploaded):

```bash
git worktree add --detach /tmp/wt HEAD && cp -r .vercel /tmp/wt/   # .vercel is not in git: run `vercel link --scope hire-ai-1 --project tibyaan-academy` if missing
cd /tmp/wt && npx vercel deploy --yes --token proxyinjected00000000000          # preview
cd /tmp/wt && npx vercel deploy --prod --yes --token proxyinjected00000000000   # production — ONLY on "production deploy karo"
```

If `.vercel/` is missing, recreate it (IDs are not secret):

```bash
mkdir -p .vercel && echo '{"projectId":"prj_CpogTKqhdUC4usPpGPkEuzvNaBaA","orgId":"team_r4BFHAVEzaMsdRn94zQJ32gT"}' > .vercel/project.json
```

The proxy replaces the dummy token. Preview hosts are protected: read them
with `npx vercel curl <url> --token proxyinjected00000000000`, and the exact
preview host may need adding to the environment's allowed hosts.
Preview `DATABASE_URL` is the **same database as production** — previews write real data.

## 6. Owner's to-do (none done yet as of 24 Dec; owner will give secrets at the end)

1. **New Cloudflare token** (old one expired 14 Dec; Account → Turnstile → Edit,
   via the secure form) **plus the Account ID** → then Claude adds `vercel.app` to the Turnstile
   widget's hostnames (preview captcha shows "Unable to connect" until then).
2. **Namecheap** DNS (domain is on Namecheap, not Cloudflare) → Advanced DNS →
   TXT Record, Host `_dmarc`, Value `v=DMARC1; p=none;`. Fixes mail landing in spam.
3. **Google Auth Platform → Branding** (fixes "supabase.co" on Google sign-in):
   app name, logo, home `https://tibyaanacademy.com/en`, privacy `/en/privacy`,
   terms `/en/terms`, authorized domains `tibyaanacademy.com` and `supabase.co`;
   publish; submit verification.
4. ~~GA4 key event~~ — `enrollment_submit` marked (27 Dec). It is the only
   enquiry event, on production and on the growth branch, and the one to import
   into Google Ads.
5. **Revoke old tokens**: Supabase token `claude-code-audit` and any token ever pasted in chat.
   The Supabase token Claude used is already invalid; a **new write token** is
   needed (secure form) for the bot deletion and the post-deploy email templates.
6. **Bot accounts (21)** — owner APPROVED deletion; Claude's auto-mode safety check
   blocked the delete. Either the owner deletes them in Supabase → Auth → Users,
   or allows Claude to. How to find them: signed up 19 Sep – 5 Dec 2026, a
   meaningless one-word name (e.g. "Jtbqdx", "Gdwinkxbx"), a Gmail address
   padded with many dots, `needs_onboarding` true, no row in the app `users`
   table (checked). Back up `auth.users` rows before deleting — **the project
   has no backups**.
7. ~~Decide on `course-pdfs`~~ — owner: free, keep public (27 Dec).
8. ~~Test the preview, then say "production deploy karo"~~ — done, 29 Dec.
9. ~~Google access for the weekly report~~ — connected 30 Dec. ~~Sitemap in Bing~~ — submitted
   30 Dec. Before adverts: Google Ads linked to Analytics.

## 7. Known, deliberately not done yet

- Courses page LCP ~5.5 s on simulated mobile; image is already eager/high priority. Remaining cost is JS.
- Supabase is in Tokyo, Vercel in iad1 — every auth check crosses the Pacific.
  Moving region = new project + migration; owner decision.

## 8. Rules that stay in force (owner's words, condensed)

- `main` and production: nothing without the owner's explicit approval; production only on "production deploy karo".
- Do not delete anything (data, accounts, files in storage) without approval. **No backups exist.**
- Never ask for secrets in chat; use `request_credential`. Never commit secrets.
- Schema changes ship with their migration (`docs/schema-and-migrations.md`).
- Report your own mistakes plainly.

## 11. Claude runs the growth system on a schedule (29 Dec 2026) — running since 30 Dec 2026

The owner's words: Claude is to run the system itself, on its own schedule, tell
them by email or WhatsApp whenever an approval is needed, and prefer free ways.

- Owner's guide: `docs/growth/claude-schedule.md`. Rules: CLAUDE.md → "Growth".
- **Switched on 30 Dec.** The owner made the key on Admin → Growth and saved it in
  the settings of the cloud environment `tibyaan-growth` (Network secrets: host
  `tibyaanacademy.com`, header `Authorization`, prefix `Bearer`). A new key ends
  the old one, so it must then be saved there again.
- **First real run, 30 Dec 06:17 UTC:** one article for Ramadan saved as
  `pending_review`, approval email accepted (`emailed: true`). No lesson: 12 old
  ones were waiting, and the queue stops at four. Ten of those twelve repeat a
  subject that is already live; one (the old woman, 2026-10-25) may rest on a story
  without a source.
- **Same day, by the owner:** the article approved (live), the twelve old lessons
  rejected, so new lessons can be written again.
- **Claude key of the site.** Until 30 Dec Anthropic answered 401 "invalid
  x-api-key" to production's `ANTHROPIC_API_KEY` (last changed 13 Oct), so AI
  Ustaz, the teacher assistant, tajweed check and the site's own writer were
  down. The owner replaced it and production was built again. **Works:** AI Ustaz
  answered the owner on 30 Dec (screenshot). `/api/health` cannot tell, it only
  looks whether the variable exists. The scheduled Claude does not use this key.
- **Sitemap fix `7473be3`, live since 30 Dec.** Vercel served the build's copy as a
  static file, so an approved article reached the sitemap only with the next
  deploy. Now it is made on every request (checked live: age 0, not cached).
- The owner's word for a production deploy has to be typed in the deploy session
  itself, "Tibyaan: PRODUCTION DEPLOY"; a word relayed from here is refused there.
- **Approved by the owner on 30 Dec, live, and in the sitemap without a deploy:** the
  Urdu article on finishing the Quran in Ramadan and the English lesson on Rabbana
  atina. The approval emails reach the inbox, not Spam (owner).
- **Google turns new service accounts away.** Search Console and Analytics answer
  "email not found" when a service account made after about 23 April 2026 is added
  as a user. Google knows, no fix was announced, and a report of 8 December still
  has it (found by search; Google's own pages could not be opened from here). So
  the service account was replaced by a "Connect Google" button on Admin →
  Growth (`src/lib/seo/google-auth.ts`), which uses the Google project the login
  already has. It finds the Search Console entry and the Analytics property
  itself, and the two may belong to different Google accounts.
- **Connected on 30 Dec, lost by 1 Jan (see below).** The owner signed in with Google on Admin →
  Growth; the page shows the Search Console domain entry and the Analytics
  property, one account for both, no problems. A new client
  secret in Google means connecting again.
  Steps: `docs/growth/access-guide.md`.
- **WhatsApp numbers of enquiries: live since 30 Dec.** The form saved whatever
  was typed, so numbers without a calling code gave dead or foreign links. Now the
  country comes first, its code stands in front of the number, and
  `src/lib/enquiries/phone.ts` (server only) saves the full number or asks again. The
  admin list reads old enquiries the same way; the database is not changed.
  Signup has the same check since the deploy of `ed26817`.
- **Pixels.** Meta's is on since 30 Dec. Checked on the live site: nothing before
  consent, the right number after it. Meta's Events Manager shows one PageView from
  30 Dec, so the connection works. Later tests of the owner did not show up. Run with
  Meta's real script on the live site (its reports caught, not sent): one event each
  time a page is loaded after "Accept", none after "No, thank you", none when a page is
  opened by a click. The last one was our mistake, live since `ed26817`: run again on the live
  site, a click now reports its page too. A test also
  shows nothing with an ad blocker, or after an earlier "No, thank you": footer →
  Cookie settings. The dataset had a red triangle on 31 Dec: its Diagnostics tab is
  still to be read. TikTok's waits for its id (`docs/growth/access-guide.md`,
  section 4). Automatic Advanced Matching has to
  stay off in both, because the privacy page says no email or phone number is sent.
  TikTok's policy does not allow paid ads with religious content, so its pixel is of
  no use until TikTok says yes in writing.
- **Bing:** site imported and sitemap submitted 30 Dec, status "Processing", no errors
  (owner's screenshots). Nothing more to do there.
- **Google Analytics, 3 to 30 Dec** (Google's own email to the owner): 138 active
  users, 90 the month before; 26 seconds average. Small numbers, so percentages mean
  little. Our own work in the admin, teacher and student pages is in them; since
  30 Dec 21:56 UTC it is no longer counted. **Offered, not asked for:** login and signup have no title of their
  own ("… | Tibyaan Academy" twice).
- **Live since 30 Dec, 21:56 UTC (`ed26817`), checked on the live site:**
  - Signup and the enquiry form refuse an email whose domain takes no mail and a number
    that cannot be a mobile in the chosen country, and say so under the field
    (`src/lib/enquiries/contact.ts`). The mail lookup works on Vercel. It cannot tell
    whether a mailbox or a WhatsApp account exists.
  - The box at the end of the homepage asked for name and email and **sent them nowhere**.
    It is now a button to signup.
  - Analytics no longer counts `/student`, `/teacher`, `/admin` (`src/lib/private-areas.ts`);
    the weekly report lists the pages most people opened. The figures drop from that day:
    that is our own work leaving them, not visitors.
  - Not tested live: a real signup and a real enquiry.
- **The first build of `ed26817` failed, the second one worked.** All errors were about the
  font Playfair Display ("next/font/google queries have exactly one entry"); the font code
  had not changed. The build fetches fonts from Google, so it can happen on any deploy: the
  old version stays live, try once more. Serving the fonts from the repository
  (`next/font/local`) would end it. Offered to nobody yet, not urgent.
- **Waiting for the next deploy:** Afghanistan in the country list of signup and onboarding.
  The old onboarding list had it; it was lost when both pages took one list, so since
  `7c8a441` those families have to choose "Other".
- **Live since 31 Dec (`7c8a441`).** Tested on a local copy, looked at live by reading only.
  Not tried live: a real trial request with a time (email, admin list, calendar), a real
  signup through to the course, the payments page.
  - **Which button goes where** (owner's word, 31 Dec). Free trial with a teacher:
    `/free-trial`, the short form, no account, with `?course=` or `?country=` when the
    page knows it. Enroll or Select plan: `/signup?course=…&plan=human_ai`. AI-only
    cards: `/signup?plan=pure_ai`, with a label that says AI. Join as teacher:
    `/signup?role=teacher`. Keep to this when adding a button. The course, plan and
    country travel in the account's metadata (`src/lib/auth/signup-choice.ts`) and are
    filled in already on the onboarding page.
  - **The family chooses the time of the free trial** (`trial-time-picker.tsx`,
    `src/lib/enquiries/trial-time.ts`): eight days, half hours, in their own time zone,
    from 24 hours ahead. It is a request, confirmed by a person on WhatsApp within
    24 hours; nothing checks whether a teacher is free. Stored as the last line of the
    enquiry's `message` (no migration): read it with `readTrialTime()`. Google Calendar
    is a link that opens a filled-in event, for the family and for the academy, so there
    is no Google sign-in or key. Its format is documented by the community, not by
    Google. Not tried: saving the event in a real Google account.
  - **Payments page of the student:** subscribe, upgrade, choose plan and the family
    code did nothing, and confirming a cancellation cancelled nothing. The plan buttons
    now open WhatsApp and cancelling asks Stripe. **Still missing:** no page sends a
    student to `/api/payments/checkout`, so one-to-one plans need a pay button when
    online payment is switched on (group classes have theirs).
  - **A student who left before choosing a course** is sent back to choose one
    (`student/layout.tsx`). They used to land on an empty dashboard with no row in
    `users`, so no admin page showed them.
  - Signing in from a group class returns to that class.
  - The teacher's lessons page lost its "mark complete" button: nothing in the code
    creates a lesson, so that page is always empty. Not decided what to do with it.
  - Signup says so when the connection drops, and keeps what was typed.
  - The WhatsApp number given at signup is saved in the student's profile (owner's word,
    31 Dec; `src/lib/enquiries/parent-number.ts`): new students when they choose a course,
    older accounts at their next sign-in with a password. The admin list shows it, and the
    family discount starts to work. Parent reports stay off (`PARENT_REPORTS_ENABLED`).
    Accounts made with Google give no number, and a teacher's number is still not saved
    anywhere: `teacher_profiles` has no column for it, so that needs a migration.
- **Family discount: only a sibling who pays counts** (owner's word, 1 Jan 2027;
  `familyChildIndex` in `src/app/api/payments/checkout/route.ts`; waits for the next
  deploy). Free trials, paused, cancelled and failed Stripe payments do not count. The
  order is who started paying first, not who signed up first, so an elder child who
  starts second still gets it. Fourteen family cases checked on a local database.
  **Limit:** for a family that pays outside Stripe, "pays" means that an admin confirmed
  the schedule (the enrollment becomes `active`); the site has no record of the money.
- **Google's access ended by 1 Jan 2027, two days after connecting.** The first Friday
  report could read neither Search Console nor Analytics: `invalid_grant`, "Token has
  been expired or revoked". So the numbers have never been read yet. The cause is not
  known. The 7 days of an app in "Testing" do not fit; what fits is access removed in the
  Google account, or given for a limited time. The owner has to press "Connect again" on
  Admin → Growth and look at two settings (`docs/growth/access-guide.md`, section 1).
  The page keeps saying "set up" after access ends; only the report of Friday tells.
  Offered: a daily check with an email.
- **Articles on 2 Jan:** 3 of 58 live (Ramadan in English, Urdu and Arabic, 3 of 11), none
  written by the site's own writer. The run of 1 Jan worked by itself, and the owner
  approved its article and its lesson the same day.
- **TikTok account "from the USA":** advised against. TikTok sets the region from the
  SIM and IP at sign-up and calls hiding the real location deceptive. Ways that are
  fine: an ordinary account with English videos, or one run by a person who lives
  there. See `docs/growth/access-guide.md`, section 4.
- **References.** The owner allowed `quran.com`, `api.quran.com` and `sunnah.com`
  in `tibyaan-growth` on 30 Dec. Every ayah is now read from api.quran.com.
  sunnah.com turns automatic visitors away (its own bot check, 403), so a hadith is
  checked in search extracts of that site and the draft says so; the reviewer opens
  the link once. sunnah.com has an official API with a key, if the owner wants one.
- The scheduled tasks exist since 29 Dec, in the owner's Claude account:
  "Tibyaan: dars aur mazameen likhna" (Mon, Wed, Fri 10:37 Pakistan) and
  "Tibyaan: hafta-war growth jaiza" (Saturday 10:38). They run in a cloud
  environment of their own, `tibyaan-growth`, which can reach
  only tibyaanacademy.com and those three, and holds no Vercel or database access. Their prompts are
  complete in themselves and are changed there, not in this repository.
- **Tested** on a local production build with a local database and mocked email:
  who may use the key, refused drafts, saved drafts, rewrites, approval, share
  text, message limit, reminders, and the paid writer standing back and taking
  over.
- **Checked live after the deploy (29 Dec), reading only:** all 151 sitemap
  addresses answer 200, each names itself as canonical and has its own title and
  a description; the new routes refuse without the key (401); Admin sends to the
  login and keeps the address; eight pages at phone and laptop size show no
  script error and no sideways scroll. **Not tested live:** sign-in, an enquiry,
  what the approval email looks like in the inbox, AI Ustaz.
- `docs/migration-enquiry-attribution.sql` was run on production by the owner on
  30 Dec (screenshot: "Statement executed successfully"). Works: an enquiry of the
  same day shows "Came from: Direct" in the admin list.
- WhatsApp to the owner was left out: Meta bills business messages and wants
  approved templates. Email and the Claude app's own notification are free.

## 9. Where the history is

- `docs/audit-2026-12.md` — the December audit (Roman Urdu), findings 1–16 and fix status.
- `docs/AUDIT-2026-09.md`, `docs/phase-*` — earlier phases.
- `docs/silent-failure-sites.md` — the silent-failure register.
- PR #5, #6, #7 and #8 (merged) and #9 (open) descriptions on GitHub.

## 10. Growth system (branch `claude/adoring-planck-qa38dk`, 25 to 28 Dec 2026) — LIVE since 29 Dec 2026

Owner's guides in Roman Urdu: `docs/growth/README.md`, `access-guide.md`,
`ads-plan.md`. Technical rules: CLAUDE.md → "Growth".

- **Urgent part: the AI.** Anthropic's documentation says the model production
  names (`claude-sonnet-4-5-20250929`) was retired on 30 Nov 2026. If so, AI
  Ustaz, dars, quizzes and spam checks have answered errors since then. Read in
  the documentation, **not confirmed on production**. This branch moves every
  call to one constant, `src/lib/claude/model.ts`.
- Article engine (Mon/Wed/Fri), weekly growth report (Friday), Admin → Growth,
  IndexNow, enquiry emails with the ad source, cookie consent and pixels,
  `/free-trial`, Google Ads files for five countries.
- **Tested** on a local database with Claude, Google and Meta **mocked**. Never
  run against the real services. No CSV has been imported into Google Ads.
- **Deploy order:** back up → `docs/migration-enquiry-attribution.sql` (one
  nullable column) → deploy. If the deploy lands first nothing breaks:
  enquiries are saved without their source and an alert says so.
- **After the deploy:** ask AI Ustaz one question; send one test enquiry and see
  the email arrive; open `/api/blog/generate` once with the cron secret and
  look at the article in Content Review.
- **Added 27 Dec, on the owner's go-ahead** ("pehle duplicate adjust karo, phir
  plan start karo, ehtiyat ke sath"):
  - *Duplicates.* Nothing was deleted and every old address still opens. 165
    article addresses hold 77 real texts; the other 88 now name their original
    in the canonical, `og:url` and JSON-LD, and only the 77 are in the sitemap.
    Checked against a copy of the 33 live articles. Old `/dars/<id>` links
    redirect. Teacher profiles no longer claim to be the home page; one with a
    bio under 150 characters is `noindex` (5 of 6 today). No screen
    lets anyone edit a bio yet.
  - *Country and course pages* answer real questions in five languages, with
    fees from the pricing config (`src/lib/data/questions.ts`,
    `country-questions.ts`, `course-guides.ts`).
  - *Ramadan* topics are written first while `isRamadanSeason()` is true. To be
    useful in 2027 they must be approved by about 15 January.
  - *Weekly report* also reads GA4 when `GA4_PROPERTY_ID` is set.
  - `docs/growth/outreach-kit.md`: messages for the owner to send.
- **Added 28 Dec** (the owner asked for a full review, dars twice a week, and
  reviews mentioned where needed):
  - *Dars* are written on Tuesday and Thursday into the review queue
    (`src/lib/content/dars-queue.ts`). The writer is given the titles we already
    have, and the job stops while four lessons wait.
  - *Repeated lessons.* 14 of the 33 live lessons repeat another one. Nothing
    was deleted: `src/lib/content/repeated-dars.ts` points Google to the kept
    lesson and leaves the repeat out of the lists. Removing a line undoes it.
    The sitemap now holds 51 lesson addresses, 151 in all.
  - *Reviews.* What the site already showed was left as it was, on the owner's
    word. New: an enrolled student writes one from My Courses, an admin approves
    it, and only then does it appear on the home, course, country, free-trial and
    `/reviews` pages. It used to approve itself when the AI score was low, and
    the AI check had always failed for want of a cookie.
  - *Empty lists* (`/reviews`, `/group-classes`, `/dars-circles`) stay out of
    Google until they have something (`src/lib/content/live-sections.ts`).
  - *Phones.* Lighthouse, local production build, before → after: home 70 → 94,
    Hifz course 74 → 98, pricing 69 → 93. Page headers no longer wait for the
    scripts. `/ur` stays near 71: its opening text is shorter than the cookie
    question, so Chrome times the page by that.
  - *Lessons and places.* The lesson writer had to put one country page link in
    every lesson, which is where "online Quran classes in Germany" inside a
    hadith came from. It now links to one course and names no place. Google
    descriptions no longer run the heading into the first sentence.
  - *Reading.* `@tailwindcss/typography` was never installed, so every `prose`
    class did nothing and links in lessons looked like plain words. Now it is.
  - `docs/growth/articles-and-links.md`: what an article is and is not, where
    real links come from, who does what. There are **no articles on the site
    yet**; the 33 published pieces are all lessons.
- **LIVE since 29 Dec 2026: the 22 lessons of 28 Sep to 20 Oct are clean.** They
  were padded with city lists and phrases in other languages. The owner ran
  `docs/clean-dars-place-names.sql` in Neon's SQL Editor on **production**, on
  their own word, before any deploy: 22 cleaned, 22 old copies kept in the table
  `daily_dars_before_cleaning` (undo is in the file's header, drop the table only
  when the owner says so). All 110 live pages checked, addresses unchanged. The
  file also ran on a backup branch first. The owner chose not to give a Neon API
  key: database work goes through them, as files that can be pasted.
- **Decisions the owner still has to make:**
  - Three of the cleaned lessons (`2026-09-28`, `2026-10-13`, `2026-10-18`) quote
    "Seek knowledge from the cradle to the grave" as a hadith.
    Scholars say it is not one. Left as it was: a ruling for the owner's ustaz.
  - The three lessons on wiping over socks disagree on when the 24 hours start.
    A scholar has to say which is right. Left for now, on the owner's word.
- **Open with the owner:** the record behind the reviews and figures shown on the
  site. Settle it before any paid advert. Left as they were for now.
- Owner must read section 6 of `/privacy` before the deploy: it now describes
  the advertising cookies.
- Figures the site states without a record behind them are listed in
  `access-guide.md`. Settle them before paying for adverts.

**Live site read on 25 Dec 2026 (nothing changed there):**

- `/api/health` answers 503: `STRIPE_SECRET_KEY` is missing. Nobody can pay on
  the site. Settle this before paying for adverts. Left for now, on the owner's
  word (28 Dec).
- The newest lesson online is dated 20 Oct. Lessons wait for approval, and the
  audit found the admin review screens broken until December, so a backlog is
  likely in `/admin/content-review`. Not checked in the database.
- `/fr/dars/…` shows English text under a French address. 33 lessons and
  articles make 170 sitemap addresses; this branch lists only real languages.
