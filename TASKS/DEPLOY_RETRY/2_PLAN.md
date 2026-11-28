# DEPLOY_RETRY — phase 1 plan (no repository change in this phase)

Item: retry the deploy's database connection before failing the deploy.
Branch: `fix/deploy-retry` cut from `origin/main`. Expected PR: #162.
Decisions source: `0_OWNER_DECISIONS.md` (D1–D5) and `1_PROMPT.md` — all settled; nothing in scope is open.

## Contract

**Scope.** Touch exactly three files:
- `apps/api/scripts/migrateOnDeploy.ts` — retry a database connection failure (P1001/P1002) in `prisma migrate deploy`.
- `apps/api/scripts/migrateOnDeploy.unit.test.ts` — keep the three `migrationStep` tests; add six unit tests.
- `docs/development/setup.md` — one sentence in the "Migrations, on production deploys only." bullet.

**Acceptance criteria.**
1. `isConnectionFailure(output)` returns true for P1001/P1002 (whole-word match `/\bP100[12]\b/`), false for anything else (P3009, P3018, SQL error, `''`).
2. `RETRY_WAITS_MS` is `[5_000, 10_000, 20_000]`, read-only — four attempts in all.
3. `migrateWithRetry(run, wait, log)`: success → `true`; non-connection failure → `false` at once (no wait); connection failure → wait + retry while a wait remains; after the last attempt → `false`. Log lines exactly as specified; never name output, URL, or env value.
4. `main` is async: `run` spawns `npx prisma migrate deploy` (same `cwd` and `step.env` as today), captures stdout+stderr and writes both to the build log in full; `wait` is `setTimeout`; `log` is `console.error`; `migrateWithRetry === false` sets `process.exitCode = 1`. `skip`/`fail` branches unchanged; `if (import.meta.main)` kept.
5. Top comment gains one sentence about the retry.
6. All three existing `migrationStep` tests unchanged; six new tests pass; break (isConnectionFailure → false) makes tests 1/3/4 fail; restore → all pass.
7. Docs sentence inserted word for word.
8. `git status` clean before and after; staged by path; one commit; commit message and PR body written to files outside the repo; no tool attribution.

**Out of scope.** `migrationStep` logic; anything in `apps/api/src`, `apps/web`, `packages/shared`; CI/workflow files; `test:api` (not run locally per D5; CI runs it); pushing to `main`; merging.

## Stronger decisions

None required — D1–D5 settle what is retried, the attempts/waits, the test shape, the executor, and `test:api`. One optional strengthening, at no cost: export `RETRY_WAITS_MS` (the prompt lists it as an addition; the plan's test 4 asserts the waits equal that constant, so it must be exported and referenced rather than repeated as magic numbers). Recommendation: export it, as in the planned code below. This is not an architectural change.

## Related findings

None fold in. Open findings (23, 65, 152, 221, 230, 231, 233, 234) all concern UI/docs/alerts; none touches `apps/api/scripts/` or the deploy path, and none has a "Resolves when" that this item affects.

## Files it edits (exactly three)

1. `apps/api/scripts/migrateOnDeploy.ts`
2. `apps/api/scripts/migrateOnDeploy.unit.test.ts`
3. `docs/development/setup.md`

No other file is read for modification, created, or deleted.

## Exact new code: apps/api/scripts/migrateOnDeploy.ts (whole file)

```ts
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

// The deployment's migration step (docs/development/setup.md, The deployment), run by vercel.json's
// buildCommand once the build has succeeded. Only a production deploy migrates, and it does so over
// Neon's direct connection, DIRECT_URL: the app keeps the pooled DATABASE_URL, whose transaction
// pooling migrations do not support. Prisma reads DATABASE_URL (prisma.config.ts), so the migration's
// own process gets the direct URL under that name; nothing else changes. A failed migration exits
// non-zero, which fails the deploy. A database connection failure (Prisma's P1001 or P1002) is
// retried — four attempts in all, with waits of 5, 10 and 20 seconds; any other failure fails the
// deploy at once. Locally and in CI this never runs: the lanes migrate their own databases.

export type MigrationStep =
  | { kind: 'skip'; message: string }
  | { kind: 'fail'; message: string }
  | { kind: 'migrate'; env: NodeJS.ProcessEnv };

/** What this build does to the database, from its environment. Never names a URL's value. */
export function migrationStep(env: NodeJS.ProcessEnv): MigrationStep {
  if (env.VERCEL_ENV !== 'production') {
    return {
      kind: 'skip',
      message: `Not a production deploy (VERCEL_ENV=${env.VERCEL_ENV ?? 'unset'}): no migration.`,
    };
  }
  if (!env.DIRECT_URL) {
    return {
      kind: 'fail',
      message:
        "DIRECT_URL is not set: a production deploy migrates over Neon's direct connection, never the pooled DATABASE_URL.",
    };
  }
  return { kind: 'migrate', env: { ...env, DATABASE_URL: env.DIRECT_URL } };
}

/** Prisma's connection-failure codes, matched as whole words: P1001 and P1002 only. */
const CONNECTION_FAILURE_CODES = /\bP100[12]\b/;

/** True when Prisma's output names a connection failure (P1001 or P1002). */
export function isConnectionFailure(output: string): boolean {
  return CONNECTION_FAILURE_CODES.test(output);
}

/** The waits between migration attempts, in milliseconds. Read-only: four attempts in all. */
export const RETRY_WAITS_MS: readonly number[] = [5_000, 10_000, 20_000];

/**
 * Runs `run` until a migration attempt succeeds, retrying only connection failures.
 * Returns `true` when an attempt succeeded, `false` otherwise. The log lines never name the
 * output, a URL or any environment value. Tests pass a fake `wait` that resolves at once.
 */
export async function migrateWithRetry(
  run: () => { ok: boolean; output: string },
  wait: (ms: number) => Promise<void>,
  log: (line: string) => void,
): Promise<boolean> {
  const attempts = RETRY_WAITS_MS.length + 1;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const result = run();
    if (result.ok) return true;
    if (!isConnectionFailure(result.output)) return false;
    const matched = result.output.match(CONNECTION_FAILURE_CODES);
    const code = matched ? matched[0] : '';
    if (attempt < attempts) {
      const waitMs = RETRY_WAITS_MS[attempt - 1];
      log(`Can't reach the database (${code}); attempt ${attempt} of ${attempts} failed, retrying in ${waitMs / 1000} s.`);
      await wait(waitMs);
    } else {
      log(`Can't reach the database (${code}) after ${attempts} attempts; the deploy fails.`);
    }
  }
  return false;
}

/** One `npx prisma migrate deploy` attempt; writes its output to the build log in full. */
function runMigration(env: NodeJS.ProcessEnv): { ok: boolean; output: string } {
  const result = spawnSync('npx prisma migrate deploy', {
    cwd: join(import.meta.dirname, '..'),
    env,
    encoding: 'utf8',
    shell: true,
  });
  const stdout = result.stdout ?? '';
  const stderr = result.stderr ?? '';
  process.stdout.write(stdout);
  process.stderr.write(stderr);
  return { ok: result.status === 0, output: stdout + stderr };
}

async function main() {
  const step = migrationStep(process.env);
  if (step.kind === 'skip') {
    console.log(step.message);
    return;
  }
  if (step.kind === 'fail') {
    console.error(step.message);
    process.exitCode = 1;
    return;
  }
  const ok = await migrateWithRetry(
    () => runMigration(step.env),
    (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    console.error,
  );
  if (!ok) process.exitCode = 1;
}

if (import.meta.main) {
  await main();
}
```

Notes on the code vs. today's file:
- `migrationStep` and the `MigrationStep` type are unchanged.
- `execSync` + `stdio: 'inherit'` is replaced by `spawnSync` with captured `stdout`/`stderr`, both written to `process.stdout`/`process.stderr` — Prisma's own message still reaches the build log exactly as before.
- `main` is `async`; TLA kept behind `if (import.meta.main)`.
- `erasableSyntaxOnly`: no enums, namespaces, or parameter properties; the only import names a Node builtin, so no relative `.ts` import issue arises.

## Exact new code: apps/api/scripts/migrateOnDeploy.unit.test.ts (whole file)

```ts
import { describe, expect, it } from 'vitest';

import { isConnectionFailure, migrateWithRetry, migrationStep, RETRY_WAITS_MS } from './migrateOnDeploy.ts';

const POOLED = 'postgresql://app:secret@ep-x-pooler.eu-central-1.aws.neon.tech/masaha';
const DIRECT = 'postgresql://app:secret@ep-x.eu-central-1.aws.neon.tech/masaha';

describe('migrationStep', () => {
  it('migrates only a production deploy, over the direct connection', () => {
    const step = migrationStep({
      VERCEL_ENV: 'production',
      DATABASE_URL: POOLED,
      DIRECT_URL: DIRECT,
    });

    expect(step.kind).toBe('migrate');
    // Prisma reads DATABASE_URL (prisma.config.ts): the pooled one is replaced for this run only.
    expect(step.kind === 'migrate' && step.env.DATABASE_URL).toBe(DIRECT);
  });

  it.each([['preview'], ['development'], [undefined]])(
    'leaves the database alone on any other build (VERCEL_ENV=%s)',
    (vercelEnv) => {
      const step = migrationStep({ VERCEL_ENV: vercelEnv, DIRECT_URL: DIRECT });

      expect(step.kind).toBe('skip');
    },
  );

  it('fails a production deploy that has no direct connection, rather than migrate the pooled one', () => {
    const step = migrationStep({ VERCEL_ENV: 'production', DATABASE_URL: POOLED });

    expect(step.kind).toBe('fail');
    expect(step.kind === 'fail' && step.message).toContain('DIRECT_URL');
    expect(step.kind === 'fail' && step.message).not.toContain('secret');
  });
});

describe('isConnectionFailure', () => {
  it('is true for P1001 and P1002 only', () => {
    expect(
      isConnectionFailure('Error: P1001: Can\'t reach database server at `ep-x.eu-central-1.aws.neon.tech:5432`'),
    ).toBe(true);
    expect(
      isConnectionFailure('Error: P1002: Can\'t reach database server at `ep-x.eu-central-1.aws.neon.tech:5432`'),
    ).toBe(true);
    expect(isConnectionFailure('Error: P3009: ...')).toBe(false);
    expect(isConnectionFailure('Error: P3018: ...')).toBe(false);
    expect(isConnectionFailure('')).toBe(false);
  });
});

describe('migrateWithRetry', () => {
  function harness(results: Array<{ ok: boolean; output: string }>) {
    const calls: Array<{ ok: boolean; output: string }> = [];
    const waits: number[] = [];
    const logLines: string[] = [];
    const run = () => {
      const result = results[calls.length] ?? { ok: false, output: '' };
      calls.push(result);
      return result;
    };
    const wait = (ms: number) => {
      waits.push(ms);
      return Promise.resolve();
    };
    const log = (line: string) => {
      logLines.push(line);
    };
    return { run, wait, log, calls, waits, logLines };
  }

  it('succeeds at the first attempt', async () => {
    const { run, wait, log, calls, waits, logLines } = harness([
      { ok: true, output: 'Applied migrations' },
    ]);
    expect(await migrateWithRetry(run, wait, log)).toBe(true);
    expect(calls).toHaveLength(1);
    expect(waits).toEqual([]);
    expect(logLines).toEqual([]);
  });

  it('retries a P1001 once and then succeeds', async () => {
    const { run, wait, log, calls, waits, logLines } = harness([
      { ok: false, output: 'Error: P1001: Can\'t reach database server at `ep-x.eu-central-1.aws.neon.tech:5432`' },
      { ok: true, output: 'Applied migrations' },
    ]);
    expect(await migrateWithRetry(run, wait, log)).toBe(true);
    expect(calls).toHaveLength(2);
    expect(waits).toEqual([5000]);
    expect(logLines).toEqual([
      'Can\'t reach the database (P1001); attempt 1 of 4 failed, retrying in 5 s.',
    ]);
  });

  it('fails after four P1001 attempts', async () => {
    const broken = { ok: false, output: 'Error: P1001: Can\'t reach database server at `ep-x.eu-central-1.aws.neon.tech:5432`' };
    const { run, wait, log, calls, waits, logLines } = harness([broken, broken, broken, broken]);
    expect(await migrateWithRetry(run, wait, log)).toBe(false);
    expect(calls).toHaveLength(4);
    expect(waits).toEqual([...RETRY_WAITS_MS]);
    expect(logLines).toHaveLength(4);
    expect(logLines[logLines.length - 1]).toBe(
      'Can\'t reach the database (P1001) after 4 attempts; the deploy fails.',
    );
  });

  it('fails at once for a non-connection failure such as P3018', async () => {
    const { run, wait, log, calls, waits, logLines } = harness([
      { ok: false, output: 'Error: P3018: ...' },
    ]);
    expect(await migrateWithRetry(run, wait, log)).toBe(false);
    expect(calls).toHaveLength(1);
    expect(waits).toEqual([]);
    expect(logLines).toEqual([]);
  });

  it('never logs the output, a URL or an environment value', async () => {
    const { run, wait, log, calls, waits, logLines } = harness([
      { ok: false, output: 'Error: P1001: Can\'t reach database server at `ep-x.eu-central-1.aws.neon.tech:5432` (secret in output)' },
      { ok: true, output: 'Applied migrations' },
    ]);
    expect(await migrateWithRetry(run, wait, log)).toBe(true);
    for (const line of logLines) {
      expect(line).not.toContain('neon.tech');
      expect(line).not.toContain('secret');
    }
  });
});
```

Each test and the break it catches:
1. `isConnectionFailure` true/false — break: changing `/\bP100[12]\b/` (e.g. a substring match catching `P10010`, or `\bP100\d\b` catching P1000/P1003…P1009). Caught: P3009/P3018/`''` stay false, P1001/P1002 stay true.
2. First-attempt success → `true`, `run` once, no wait, no log — break: treating success as failure (retry/wait/log on an `ok` result).
3. P1001 then success → `true`, `run` twice, waits `[5000]`, one log line — break: not retrying P1001, or the wrong wait.
4. P1001 four times → `false`, `run` four times, waits `[5000, 10000, 20000]`, last line is "after 4 attempts" — break: retrying past four attempts, or returning `true`/never returning `false`.
5. P3018 → `false`, `run` once, no wait, no log — break: retrying a non-connection failure.
6. No log line contains `neon.tech` or `secret` (outputs contain both) — break: logging the output.

Review focus (inputs no planned test exercises): the real `main` seam — `spawnSync`, writing captured output to `process.stdout`/`process.stderr`, `process.exitCode = 1` wiring, and a `null` status (process killed by signal) → `ok: false`; these are proven only by a real deploy/verification, not by the unit lane. `wait` with real `setTimeout` timing (tests use a resolving fake). `migrationStep` branches (already covered by the three unchanged tests).

## Exact docs change: docs/development/setup.md

In the bullet **"Migrations, on production deploys only."**, immediately after the sentence ending "on any other build it does nothing." (line 197 of the current file), insert word for word:

> A database connection failure (Prisma's P1001 or P1002) is retried: four attempts in all, with waits of 5, 10 and 20 seconds; any other failure fails the deploy at once.

Nothing else in the docs.

## The break

1. Temporarily change `isConnectionFailure` to `return false;` in `apps/api/scripts/migrateOnDeploy.ts`.
2. From `apps/api`: `npx vitest run scripts/migrateOnDeploy.unit.test.ts`.
3. Expect exactly these to fail: "is true for P1001 and P1002 only", "retries a P1001 once and then succeeds", "fails after four P1001 attempts".
4. Restore `isConnectionFailure`; re-run; all tests pass.
5. Record what failed; the restored break is never committed.

## Commands, in order (all from `C:\dev\masaha\app` unless noted; one at a time, foreground)

1. `git status` — must be clean.
2. `git fetch origin`
3. `git switch -c fix/deploy-retry origin/main`
4. Apply the three edits (write/replace the two script files fully; insert the one docs sentence).
5. `cd apps/api && npx vitest run scripts/migrateOnDeploy.unit.test.ts` — test file alone, all pass.
6. The break (steps above: fail, restore, pass).
7. `npm run format:check` — if it fails, `npm run format` may fix formatting; anything else: fix within limits or stop and report.
8. `npm run lint`
9. `npm run typecheck`
10. `npm run check:links`
11. `npm run check:conflicts`
12. `npm run test:unit`
13. Write the commit message to `C:\dev\masaha\workspace\TASKS\DEPLOY_RETRY\commit-message.txt` (see below).
14. `git add apps/api/scripts/migrateOnDeploy.ts apps/api/scripts/migrateOnDeploy.unit.test.ts docs/development/setup.md`
15. `git commit -F C:\dev\masaha\workspace\TASKS\DEPLOY_RETRY\commit-message.txt`
16. Verify: `git log -1 --format=%s` is the subject; `git log -1 --format=%(trailers)` prints nothing; `git show --stat HEAD` lists exactly the three files.
17. `npm run format:check`, `npm run lint`, `npm run typecheck` once more on the commit.
18. `git push -u origin fix/deploy-retry`
19. Write the PR body to `C:\dev\masaha\workspace\TASKS\DEPLOY_RETRY\pr-body.md` (see below).
20. `gh pr create --title "fix(api): retry the deploy's database connection" --body-file C:\dev\masaha\workspace\TASKS\DEPLOY_RETRY\pr-body.md --assignee @me --label fix --label area:api` (create labels with `gh label create` if missing). Expected #162.
21. `gh pr checks <n>` every 2 minutes, at most 20 times; a network error or "no checks reported" is not a failure. Then `gh pr view <n> --json mergeStateStatus` must say `CLEAN`.
22. `git switch main`
23. Write `C:\dev\masaha\workspace\TASKS\DEPLOY_RETRY\4_REPORT.md`; then stop.

## Commit message (file: C:\dev\masaha\workspace\TASKS\DEPLOY_RETRY\commit-message.txt)

```
fix(api): retry the deploy's database connection

The production deploy runs the migrations once, so a moment when the
database cannot be reached fails the whole deploy, even for a docs-only
change. A connection failure (P1001 or P1002) is now retried, four
attempts in all with waits of 5, 10 and 20 seconds; any other failure
still fails the deploy at once. Prisma's output still reaches the log.
```

No `Co-authored-by` trailer, no "generated with" text.

## PR body (file: C:\dev\masaha\workspace\TASKS\DEPLOY_RETRY\pr-body.md)

Plain prose; no tool attribution.

```
## Summary
The production deploy runs `prisma migrate deploy` once, so a moment when Neon
cannot be reached fails the whole deploy, even for a docs-only pull request.
That happened on 2026-11-27 (PR #161, docs only, failed with Prisma P1001 at
the migration step; a redeploy the next day passed). The migration step now
retries a database connection failure — Prisma's P1001 or P1002 — four
attempts in all with waits of 5, 10 and 20 seconds; any other failure still
fails the deploy at once. Prisma's output still reaches the build log in full.

## Change
- `apps/api/scripts/migrateOnDeploy.ts`: adds `isConnectionFailure`, `RETRY_WAITS_MS`
  (`[5_000, 10_000, 20_000]`), and `migrateWithRetry(run, wait, log)`; `main`
  becomes async, captures `npx prisma migrate deploy`'s stdout and stderr and
  writes both to the build log; connection failures are retried, other failures
  fail at once.
- `apps/api/scripts/migrateOnDeploy.unit.test.ts`: keeps the three `migrationStep`
  tests unchanged and adds six unit tests for `isConnectionFailure` and
  `migrateWithRetry`, using a fake `run` queue, a fake `wait` that records its
  argument without waiting, and a fake `log`.
- `docs/development/setup.md`: the "Migrations, on production deploys only."
  bullet documents the retry.

## Tests
Six new unit tests in the unit lane (`apps/api/scripts/migrateOnDeploy.unit.test.ts`):
P1001/P1002 detection; first-attempt success; one P1001 then success; four P1001s
then failure; an immediate P3018 failure; and no logging of output, URLs, or
secrets.

## Break seen failing
`isConnectionFailure` was changed to return `false` always and the test file was
run alone: the P1001/P1002 detection test, the retry-then-succeed test, and the
four-attempts test failed as expected. The change was restored and all tests
pass; the break is not committed.

## Checks run
`format:check`, `lint`, `typecheck`, `check:links`, `check:conflicts`, and
`test:unit` all pass on the branch head; `format:check`, `lint`, and `typecheck`
run again after the commit. `test:api` is not run locally per the owner's
decision (CI runs it — the change touches no code that lane exercises).

Expected PR number: #162.
```

## Differences

None found: `1_PROMPT.md`'s description of the code matches the repository exactly — `migrationStep` and its type are as described, `main` is currently sync with `execSync` + `stdio: 'inherit'`, and `if (import.meta.main)` is present. No improvisation needed; the plan follows the prompt and D1–D5 word for word.

## Decisions needed from the owner

None — every decision in scope is settled in `0_OWNER_DECISIONS.md` (D1–D5) and `1_PROMPT.md`. Phase 2 proceeds on the message "APPROVED"; otherwise stop and escalate.