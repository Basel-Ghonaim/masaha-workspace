## Summary
The production deploy runs `prisma migrate deploy` once, so a moment when the database
cannot be reached fails the whole deploy, even for a docs-only pull request. That
happened on 2026-11-27 (PR #161, docs only, failed with Prisma P1001 at the migration
step; a redeploy the next day passed). The migration step now retries a database
connection failure — Prisma's P1001 or P1002 — four attempts in all with waits of 5,
10 and 20 seconds; any other failure still fails the deploy at once. Prisma's output
still reaches the build log in full.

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
`isConnectionFailure` was changed to return `false` always and the test file was run
alone: the P1001/P1002 detection test, retry-then-succeed test, four-attempts test,
and log privacy test failed as expected. The change was restored and all tests pass;
the break is not committed.

## Checks run
`format:check`, `lint`, `typecheck`, `check:links`, `check:conflicts`, and `test:unit`
all pass on the branch head; `format:check`, `lint`, and `typecheck` were run again
after the commit and after rebasing onto current `main`. `test:api` is not run locally
per the owner's decision (CI runs it — the change touches no code that lane exercises).
