# COLD_START — the first request after the database sleeps: the decisions (approved by the owner 2026-12-03)

Source: the supervisor's probes of the live site on 2026-12-02 and 2026-12-03, production's runtime logs (read with the
Vercel CLI since 2026-12-03), and the code read on `main` 60d85315. Each item: options, the supervisor's
recommendation.

**2026-12-03 — approved by the owner** («موافق على القرارات»): **1–8 and 10 as recommended. 9 changed:** «التشغيل من
طرفك انت وليس كوبايلوت» — the executor is **Claude Code (Opus 5.5, effort medium), launched headless by the
supervisor**, two phases; the review stays (i), a targeted Claude review at effort medium. (Read by the supervisor as
"a Claude Code worker launched by the supervisor"; said to the owner, to correct if he meant otherwise.)
**Still open, the owner's steps:** 0 (the cron's history) and 2's check (Vercel › Settings › Functions, the maximum
duration). Neither blocks the plan.

**2026-12-03 — the plan approved by the owner** («موافق»), with `2b_SUPERVISOR_REVIEW.md`'s corrections: **C1 (a)** —
finding 237 kept, reframed as the visitor's wait after a quiet hour (the function's start, 1.70 s measured on the
server's side; the database's wake; the web's 15 s timeout; the visitor's connection), resolved by the supervisor's
probes after the merge; no "5–6 s" anywhere — **C2** (the new test holds a 5xx's lines too), **C3**. Phase 2 in the
worker's same session, resumed by the supervisor.

## The evidence

- **The failure, twice.** After an hour or more with no traffic, the first request to the API answered **500**
  (2026-12-02 13:43 UTC: 4.7 s; 2026-12-03 14:13 UTC: 8.1 s, seen from Gaza). The request was `GET /api/v1/zz-probe`, an
  unknown path that should answer 404. The requests right after it answered normally: `GET /api/v1/spaces` 200 in
  241 ms on the server, the same unknown path 404 in 6 ms.
- **The log of 2026-12-03** (request `wvkdw-1796307227810-…`): `Unhandled error` — `Connection terminated due to
  connection timeout: Connection terminated unexpectedly` (pg-pool, through `@prisma/adapter-pg`), then the 500 after
  **2,274 ms** in the handler.
- **The cause in the code.** `apps/api/src/db/prisma.ts` sets `CONNECTION_TIMEOUT_MS = 2_000` (since fdf2e706,
  2026-09-27, "report the database in health": chosen for `/health`, before the site ran on a database that sleeps).
  Neon's free database suspends after 5 idle minutes (finding 213); waking it took longer than 2 s. **Every request
  under `/api/v1` needs the database first,** because the general rate limit is stored in PostgreSQL (conventions §12),
  so a 404 fails too.
- **What a visitor meets** (read in the code, not tried online):
  - A **GET** is re-sent by the web twice, after 1 s and 2 s (`apps/web/src/shared/api/interceptors/retry.ts`). Home's
    first visit after a sleep shows skeletons for many seconds, then the cards (the skeletons seen on 2026-11-30).
  - A **POST without an `Idempotency-Key`** — sign-in, register, the forgotten password — is not re-sent: **the first
    one after a sleep shows the visitor a server error.** Not tried on production (a sign-in there is not ours to try).
- **Before our code runs:** about 5–6 s passed between the request and the handler on a cold instance (one
  measurement, from Gaza, so it includes the connection). A separate problem: the function's own start.
  **Corrected by the supervisor the same day (`2b_SUPERVISOR_REVIEW.md` C1):** that figure was mostly the connection.
  On the server's side (the edge's receipt in `x-vercel-id` → the handler's start) the cold start was **1.70 s**, warm
  0.02–0.06 s. Decision 6 is reopened there for the owner.
- **The timed jobs' cron — possibly stopped.** No call to `POST /api/v1/internal/jobs/run` appears in the logs from
  13:14 to 14:17 UTC on 2026-12-03 (63 minutes; the cron is set to every 60 minutes, setup › Timed jobs). An hourly call
  always meets a sleeping database (finding 213 chose it so), so each call may have failed with this same 500, and a
  cron service can stop a job that keeps failing. If so, auto check-outs, session sweeps and the photo clean-up have
  not been running online. **Not proven: only the cron service's history can say.**
- **The logs hold more than the rules allow.** The request logger redacts `cookie`, `authorization`, `masaha-near` and
  `set-cookie` (security.md › HTTP hardening), but writes every other header. Each line online therefore holds Vercel's
  `x-vercel-oidc-token` (a signed token for the deployment, valid 2 hours), `x-vercel-proxy-signature`, the
  `forwarded` signature, the visitor's IP address (`x-real-ip`, `x-forwarded-for`, `x-vercel-forwarded-for`,
  `x-vercel-proxied-for`) and their place (`x-vercel-ip-city`, `-latitude`, `-longitude`, `-country-region`,
  `-timezone`). security.md › Location keeps a device's place out of every log; the IP's place is coarser, but it is a
  place. The logs are kept one hour on this plan, and anyone with the project's access reads them.
- **A warning on every cold start:** pg logs, at `error` level, that `sslmode=require` is treated as `verify-full`
  today and will mean less from pg 9. The production connection strings live in Vercel's settings.

## Before anything: the owner's look (no code)

0. **Open the cron service's job** (setup › Timed jobs: an external cron, for example cron-job.org): is it still
   enabled, when did it last run, and what did its last runs answer? Paste or describe it. If it was stopped, it is
   turned on again **after** this item merges, so its calls meet the fix.

## Decisions

1. **What the server does while the database wakes.**
   (a) wait for it: a longer connection timeout, so the first connection after a sleep waits instead of failing;
   (b) keep 2 s and retry the connection in the server, as the deploy's migration step does (#163);
   (c) keep the database awake — **not proposed:** finding 213 and the owner's decision of 2026-11-04 (#135) chose
   that it sleeps, to stay within the free hours.
   **Recommend (a):** one value changes and nothing new is built; the wait happens once per wake; a write is never sent
   twice (a retry of a failed connection is safe, but telling it apart from a failed query is where (b) can go wrong).

2. **The value.** (a) **10 s**; (b) 5 s; (c) 30 s.
   **Recommend (a):** the wake took more than 2 s and we cannot measure it more closely (the production database's
   address is not ours to use); 10 s covers a slow wake without letting a request hang. The function's own limit must
   be longer: this project's functions probably run on Vercel's Fluid compute (a guess from the runtime the logs name),
   whose limit is far above it. **The owner confirms in Vercel › Settings › Functions** (the maximum duration). The
   cost: `/health` answers "down" after 10 s instead of 2 s when the database is truly down, and the local server's
   database check at start waits as long. No call to `/health` appears in the hour of logs read.

3. **The web.** (a) no change: with 1, the server answers slowly instead of failing, so the POSTs pass; (b) also
   re-send a POST on a 5xx. **Recommend (a):** a re-sent POST without a key can write twice; the cause is the server's.

4. **What a request's log line holds.**
   (a) **an allowlist:** the line keeps the request's method, path, id and the documented fields (conventions §10:
   user, role, space, route, status, duration) and **no request header at all**; a header Vercel adds later never
   reaches the log;
   (b) add the headers seen to the redaction list: a header added later slips through;
   (c) record a finding only.
   **Recommend (a),** in its own commit, with security.md › HTTP hardening saying what a line holds, and a test that
   sends the platform's headers and finds none of them in the captured line (with a break seen failing). The rate limit
   keeps reading the address as it does; only the log stops writing it.

5. **In this item or apart.** (a) one PR, two commits: the wait, then the log line; (b) two PRs.
   **Recommend (a):** both are what production does with a request, both small, one review covers both. Expected
   **#166**.

6. **The function's own start (5–6 s).** (a) record a finding now, with today's measurement, and measure it properly
   later (the start's own time, from the log); (b) look into it in this item.
   **Recommend (a):** the fix in 1 removes the failure; the start is a slower, separate question. Finding **237**.

7. **`sslmode`.** (a) the owner changes `sslmode=require` to `sslmode=verify-full` in Vercel's `DATABASE_URL` and
   `DIRECT_URL` — the behaviour pg has today, said explicitly; no code; the warning leaves every cold start's log — once
   this item's deployment is verified, then a Redeploy, with the supervisor reading the logs after it;
   (b) record a finding only.
   **Recommend (a), at that moment and not before:** one change at a time on production. A typo in that value stops
   the site's database, so the supervisor checks right after.

8. **The proof.**
   - No test can make a database sleep. A test that reads the constant proves nothing: none is written for the value.
     The existing `/health` test (an unreachable database reported down) stays and must pass.
   - The log line (4): a test with a break, as said.
   - **On production, after the merge:** the supervisor sends the same cold probes after an hour or more without
     traffic, three times across a day, and reads each one's log: never a 500, the wait visible in the handler's time.
   - `test:api` **runs locally** (the item changes API code; Docker on), and every lane before the push.

9. **The executor and the review.**
   (a) Copilot CLI, launched by the supervisor, two phases (the plan, then the owner's approval, then the build);
   (b) Claude Code (Opus, effort medium), launched by the owner, two phases.
   Review: (i) a targeted Claude review at effort medium (the log line is security.md's rule: a slip there writes a
   token); (ii) the supervisor alone.
   **Recommend (a) with (i).** **Decided: Claude Code, launched headless by the supervisor, with (i)** (the owner).

10. **Documents.** The connection's wait in conventions §12 (Online), next to the rate limits' line, and setup ›
    Timed jobs if 0 shows the cron stopped; security.md › HTTP hardening for 4; finding 237 recorded (and resolved
    nowhere); the findings index. No ADR: nothing architectural changes.

## Files (expected)

`apps/api/src/db/prisma.ts`, `apps/api/src/shared/http/requestLogging.ts` and its tests
(`requestLogging.unit.test.ts`, `requestLogging.api.test.ts`), `docs/backend/conventions.md`,
`docs/backend/security.md`, `docs/architecture/findings/237-….md`, `docs/architecture/findings/README.md`.
