# DEPLOY_RETRY — retry the deploy's database connection

You work in the repository `C:\dev\masaha\app` (GitHub `Basel-Ghonaim/masaha`): Masaha, a bilingual Arabic / English
web platform (npm workspaces: `apps/web`, `apps/api`, `packages/shared`; Node 24). `main` is **live in production**:
every merge deploys. Work in **two phases**. Write in English.

## Why
Vercel's production deploy runs `apps/api/scripts/migrateOnDeploy.ts` after the build (`vercel.json` › `buildCommand`).
It runs `npx prisma migrate deploy` once. On 2026-11-27 the database could not be reached for a moment (Prisma
**P1001**), so the deploy failed although the pull request was docs only; a manual Redeploy passed the next day. The
script must retry a connection failure a few times before it fails the deploy. The owner's decisions are in
`C:\dev\masaha\workspace\TASKS\DEPLOY_RETRY\0_OWNER_DECISIONS.md` — read it.

## Phase 1 — plan only (now)
Read, then write the plan to `C:\dev\masaha\workspace\TASKS\DEPLOY_RETRY\2_PLAN.md` and **stop**. Change nothing in
the repository in phase 1: no edit, no branch, no commit, no install. The plan lists: the exact new code of the script
(the whole file) and of the test file (the whole file); the exact docs change; the break you will use; the commands you
will run, in order; the commit message and the PR body (both as text). If anything below is wrong when you read the
code, say so in the plan under **"Differences"** instead of improvising.

Read first: `CLAUDE.md`; `docs/development/workflow.md` (Git and the Definition of Done);
`docs/development/testing.md`; `apps/api/scripts/migrateOnDeploy.ts` and `migrateOnDeploy.unit.test.ts`;
`vercel.json`; `apps/api/tsconfig.json` (`erasableSyntaxOnly`: Node runs this file as TypeScript directly, so no enums,
no namespaces, no parameter properties; relative imports name their `.ts` file); `apps/api/vitest.config.ts`;
`docs/development/setup.md` › "How it is served".

## Phase 2 — after the message "APPROVED" (later, in this same session)
Do exactly the approved plan, then the verification, the PR and the report.

## The change

### 1. `apps/api/scripts/migrateOnDeploy.ts`
Keep `migrationStep` and its type exactly as they are. Add:

- **`isConnectionFailure(output: string): boolean`** — true when Prisma's output names error **P1001** or **P1002**
  (match the code as a whole word, e.g. `/\bP100[12]\b/`); false for anything else (P3009, P3018, an SQL error, an
  empty string).
- **`RETRY_WAITS_MS`** — `[5_000, 10_000, 20_000]` (read-only): the waits between attempts, so **4 attempts** in all.
- **`migrateWithRetry(run, wait, log)`** — async; returns `true` when a migration attempt succeeded, else `false`.
  - `run: () => { ok: boolean; output: string }` — one `prisma migrate deploy` attempt; `output` is its stdout and
    stderr together.
  - `wait: (ms: number) => Promise<void>`; `log: (line: string) => void`.
  - Attempt; on success return `true`. On a failure that is **not** a connection failure, return `false` at once (no
    wait, no retry). On a connection failure with a wait left, log one line and wait, then attempt again. On a
    connection failure after the last attempt, log one line and return `false`.
  - The log lines (exactly; `<code>` is the matched code, `<s>` the wait in seconds):
    `Can't reach the database (<code>); attempt <n> of 4 failed, retrying in <s> s.` and
    `Can't reach the database (<code>) after 4 attempts; the deploy fails.`
  - The lines never include the output, a URL or any environment value.
- **`main`** becomes async and passes the real seams: `run` executes `npx prisma migrate deploy` with the same `cwd`
  and `step.env` as today, captures stdout and stderr, and **writes both to the build log in full** (Prisma's own
  message must still appear in Vercel's log, as it does today with `stdio: 'inherit'`); `wait` is a `setTimeout`
  promise; `log` is `console.error`. When `migrateWithRetry` returns `false`, set `process.exitCode = 1`. The `skip`
  and `fail` branches stay as they are. Keep `if (import.meta.main)`.
- Update the file's top comment by one sentence: a connection failure is retried (P1001 / P1002, 4 attempts, waits
  5, 10 and 20 s); any other failure fails the deploy at once.

### 2. `apps/api/scripts/migrateOnDeploy.unit.test.ts`
Keep the three existing tests unchanged. Add, with a fake `run` (a queue of results), a fake `wait` that records its
argument and resolves at once (**no real waiting in tests**), and a fake `log` that records lines:

1. `isConnectionFailure`: true for a P1001 sample (`Error: P1001: Can't reach database server at
   \`ep-x.eu-central-1.aws.neon.tech:5432\``) and a P1002 sample; false for a P3009 sample, a P3018 sample, `''`.
2. Success at the first attempt → `true`; `run` called once; `wait` never called; no log line.
3. P1001, then success → `true`; `run` called twice; waits `[5000]`; one log line.
4. P1001 four times → `false`; `run` called 4 times; waits `[5000, 10000, 20000]`; the last log line is the
   "after 4 attempts" one.
5. A P3018 failure → `false`; `run` called once; `wait` never called.
6. No log line contains `neon.tech` or `secret` (use outputs that contain them).

**The break:** make `isConnectionFailure` return `false` always; run the test file alone; tests 1, 3, 4 must fail. Note
what failed, restore, run again: all pass.

### 3. `docs/development/setup.md`
In the bullet **"Migrations, on production deploys only."**, after the sentence ending "on any other build it does
nothing.", insert this sentence word for word:

> A database connection failure (Prisma's P1001 or P1002) is retried: four attempts in all, with waits of 5, 10 and 20 seconds; any other failure fails the deploy at once.

Nothing else in the docs.

## Hard limits
- Touch only the three files above. Stage by path, never `git add -A` / `git add .`. No other change, no refactoring,
  no new dependency.
- No tool attribution anywhere: no `Co-authored-by` trailer, no "generated with", in the commit, the PR or files.
- Never push to `main`, never merge, never force-push. The owner merges.
- Never print or write a secret: do not read or print `apps/api/.env` or any `DATABASE_URL` / `DIRECT_URL` value.
- One commit, written to a file and committed with `git commit -F <file>` (the file outside the repository, in
  `C:\dev\masaha\workspace\TASKS\DEPLOY_RETRY\`). Subject and body, word for word:

  ```
  fix(api): retry the deploy's database connection

  The production deploy runs the migrations once, so a moment when the
  database cannot be reached fails the whole deploy, even for a docs-only
  change. A connection failure (P1001 or P1002) is now retried, four
  attempts in all with waits of 5, 10 and 20 seconds; any other failure
  still fails the deploy at once. Prisma's output still reaches the log.
  ```
- The PR: title = the commit subject; body from a file (`gh pr create --body-file`), plain prose: what changed, why
  (the 2026-11-27 failure), the tests added and the break seen failing, the checks run. Expected **#162**.
- Run heavy commands (lint, typecheck, test lanes) **one at a time, in the foreground**; never end your turn while one
  is running or before the report is written. A command killed for memory: retry it once, then let CI judge and say
  so in the report.
- Your context: at **75 %**, stop at a safe point and write `C:\dev\masaha\workspace\TASKS\DEPLOY_RETRY\3_HANDOFF_STATE.md`
  (branch, head sha, `git status`, done / not done, the exact next step), then stop.

## Verification (phase 2, from `C:\dev\masaha\app`, all must pass)
1. `git status` clean, then `git fetch origin` and `git switch -c fix/deploy-retry origin/main`.
2. Make the change. Run the test file alone (`npx vitest run apps/api/scripts/migrateOnDeploy.unit.test.ts` from
   `apps/api`, or the lane's equivalent); do the break; restore.
3. `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run check:links`, `npm run check:conflicts`,
   `npm run test:unit`. All must pass. `npm run format` fixes formatting; any other failure: fix it within the limits,
   or stop and report. `test:api` is not run locally (no code it exercises changes; the owner's decision): CI runs it.
4. Commit (`git commit -F`), then check: `git log -1 --format=%s` is the subject; `git log -1 --format=%(trailers)`
   prints nothing; `git show --stat HEAD` lists exactly the three files.
5. Run `format:check`, `lint` and `typecheck` once more on the commit. Push `fix/deploy-retry`, open the PR.
6. Wait for CI, bounded: `gh pr checks <n>` every 2 minutes, at most 20 times; a network error or "no checks
   reported" is not a failure. Expected: every check passes and `gh pr view <n> --json mergeStateStatus` says `CLEAN`.
7. `git switch main`. Write `C:\dev\masaha\workspace\TASKS\DEPLOY_RETRY\4_REPORT.md`: the PR number and URL, the head's
   full sha, each check's result, the break and what failed, anything that did not go as planned. Then stop.
