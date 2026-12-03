# COLD_START — the first request after the database sleeps

You are a **Claude Code worker** on **Masaha**, a bilingual Arabic RTL / English platform for coworking spaces in Gaza.
A fresh session, **Opus 5.5, effort medium**, in the worktree **`C:\dev\masaha\app-design`** (detached at `main` =
`60d85315`; its own `.env`s: the API on **3323** against `masaha_dev`, the web on **5323**, the API test lane on
`masaha_design_test`). `main` is **live in production**: every merge deploys. No other worker runs;
`C:\dev\masaha\app` is the supervisor's: read it only.

**You run headless** (launched by the supervisor). Run every heavy command in the foreground and wait for it; never end
your turn while a run is pending or before the phase's file is written — a headless session ends when you do. There is
no plan mode and no one to answer a question: the plan file takes plan mode's place, and a question goes in the plan's
"Questions" section.

## Two phases

1. **Now: read and plan only.** Save the plan to `C:\dev\masaha\workspace\TASKS\COLD_START\2_PLAN.md`, then end your
   turn; the supervisor resumes this session with the owner's approval. **Edit nothing in the repository in this
   phase**, and make no trial copy, scratch run or server start: what you are unsure of becomes a check of phase 2,
   named in the plan.
2. **After the approval:** `git fetch`, `git switch --no-track -c fix/cold-start origin/main`, then execute to the end
   without stopping: local verification, the push, the PR, green CI and `CLEAN`, then `4_REPORT.md`. **Never merge.**

Follow `start-work-item`, `write-plan`, `open-pr` and `final-report` (these two phases in place of their plan mode and
their stop-and-wait).

## Read first — binding

- `C:\dev\masaha\workspace\TASKS\COLD_START\0_OWNER_DECISIONS.md`: the evidence and the owner's decisions; this Work
  Item is them (decisions 1–5, 6's finding, 8, 10). Items 0 and 7 and the cron are the owner's, not yours.
- The code: `apps/api/src/db/prisma.ts` and `database.api.test.ts`; `apps/api/src/shared/http/requestLogging.ts` and
  its two tests; `apps/api/src/app.ts` (`createApp`, the general limit before every `/api/v1` route); `function.ts`,
  `server.ts` (its database check at start), `apps/api/test/global-setup.ts`, `apps/api/src/db/seed/run.ts` (the other
  users of `createPrismaClient`).
- The documents: `docs/backend/conventions.md` §10 and §12; `docs/backend/security.md` › Location and › HTTP
  hardening; `docs/architecture/findings/213-….md`; `docs/architecture/documentation.md` (how a finding is written) and
  the findings index.

## The work

1. **The wait (decisions 1, 2).** `CONNECTION_TIMEOUT_MS` in `prisma.ts` becomes **10 s**, its comment saying why: the
   database online sleeps when idle and wakes on the first connection, so that connection waits for it instead of
   failing the request. Nothing else changes in how the client connects. In the plan, say what the longer value
   changes for the other users of `createPrismaClient` (the local server's check at start, the test lane's setup, the
   seed) and for `/health` against a database that is truly down; the existing `isDatabaseUp` test (a refused port)
   must pass unchanged. **No test is written for the value** (decision 8: a test that reads a constant proves nothing).
2. **The log line (decision 4).** A request's log line keeps the request's `id`, `method` and `url` and the documented
   fields (conventions §10: the user, the role, the space, the status, the duration) and **no request header and no
   address at all** — today pino-http's default request serializer writes every header, and online the platform adds
   a signed token, the visitor's IP address and their city and coordinates. In the plan: how (a request serializer in
   `requestLogger`), what the response side keeps (unchanged: its status and headers, `set-cookie` still redacted),
   and whether the redaction list stays as defence in depth (recommended: unchanged). The address the rate limit reads
   is not touched; only the log stops writing it.
3. **The finding (decision 6).** Record **237**: on a cold instance, about 5–6 s passed between the request and the
   handler (one measurement on 2026-12-03, from outside, so it includes the client's connection); it resolves when
   the start's own time is measured from the platform's log and either accepted or reduced. Status Open; the index
   updated. Check that 237 is still the next free number.
4. **Documents (decision 10).** Conventions §12: next to the rate limits' line, that every `/api/v1` request needs the
   database first, and that online the first connection after a sleep waits up to 10 s for it (finding 213 chose the
   sleep). Security.md › HTTP hardening: what a request's line holds and never holds. Claim only what is built.
5. **Commits (decision 5):** one PR, `fix/cold-start`, expected **#166** (check both lists). Commit 1: the wait, its
   comment, conventions §12, finding 237 and the index. Commit 2: the log line, its tests, security.md (and §10 if its
   field list changes). Propose the subjects and **count each one (≤ 50)** in the plan.

## Tests (decision 8)

- **The log line:** an API-lane test sends a request carrying the platform's headers (`x-vercel-oidc-token`,
  `x-vercel-proxy-signature`, `x-real-ip`, `x-forwarded-for`, `x-vercel-ip-city`, `x-vercel-ip-latitude`,
  `x-vercel-ip-longitude`, plus `user-agent`) and finds **none of their values** in the captured line, while the id, the
  method and the url are there. A break seen failing: the default serializer back. The two existing tests stand; if
  one asserts something the change removes, the plan says how it changes **without weakening what it proves** (the
  session headers never appear).
- **The wait:** no new test; `database.api.test.ts` passes.
- Each new test seen failing by a named break.

## Hard limits

- API and docs only. No web, schema, migration, dependency or copy change. Touch only what the item needs; stage by
  path, never `git add -A` / `git add .`. No refactoring.
- Never weaken a test. No production code only a test uses. No secret read or printed (the `.env`s hold them: read a
  variable's name, never its value).
- Commits: Conventional, **every subject ≤ 50 characters**, with a body; no tool attribution; no `fixup!`. `#PRNUM` in
  documents, replaced just before the push.
- Never push to `main`, never merge, never force-push a branch that is not yours.
- The PR and the commits name no hosting provider and no free plan; in documents, add no name a section does not
  already use.
- **Heavy commands** through `node C:/dev/masaha/workspace/TASKS/IDENTITY/scripts/heavy.mjs cold <command…>` from the
  worktree's root, one at a time, **in the foreground**. A run killed for memory: retry once, then CI judges, and say
  so. Light checks (`format:check`, `check:links`, `check:conflicts`) need no grant.
- **Ports 3323 / 5323 only.** Stop your servers by PID and check the ports are free. The database needs Docker
  Desktop: if it is not running, start it and `docker start masaha-postgres-1`; never seed, migrate or reset
  `masaha_dev`.

## Verification (phase 2)

- On the head: `format:check`, `lint`, `typecheck`, `check:classes`, `check:links`, `check:conflicts`, `test:unit`,
  `test:component`, **`test:api` (required: the item changes API code)**, `NODE_ENV=production npm run build`,
  `check:build` (without `NODE_ENV=production` the build carries the showcase and `check:build` fails: a known false
  alarm).
- **One live check:** start the API on 3323, send `GET /api/v1/zz-probe` with the platform's headers above, read its
  line from the server's output: no header, no address, the id and the url there. Then `GET /health`. Stop the server
  by its PID; the port free.
- Push, PR (`open-pr`), `gh pr checks` green on the pushed head and `CLEAN`, then
  `C:\dev\masaha\workspace\TASKS\COLD_START\4_REPORT.md` (`final-report`): the PR, the full head sha, the commits with
  each subject's length, each test with its break seen failing, the live check's line (headers stripped as built),
  what ran locally and what CI judged, anything left.

## Proposed alternatives

If a decision here is wrong when you read the code, say so in the plan's "Proposed alternatives" with the reason.
Build nothing alternative before the owner's answer.
