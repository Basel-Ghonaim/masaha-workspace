# DEPLOY_RETRY — the supervisor's review of `2_PLAN.md` (2026-11-28)

Verdict: **sound; approve with the four corrections below.** The repository was untouched in phase 1 (`app` on `main`,
clean). The code, tests, docs sentence, commit message and commands match the prompt.

## Corrections (part of the approved plan)

1. **Typecheck will fail as written.** `tsconfig.base.json` sets `noUncheckedIndexedAccess`, so
   `RETRY_WAITS_MS[attempt - 1]` is `number | undefined` and cannot be passed to `wait(ms: number)`. Restructure the
   loop's failure branch on the wait itself, which also removes the `attempt < attempts` test:

   ```ts
   const waitMs = RETRY_WAITS_MS[attempt - 1];
   if (waitMs === undefined) {
     log(`Can't reach the database (${code}) after ${attempts} attempts; the deploy fails.`);
     return false;
   }
   log(`Can't reach the database (${code}); attempt ${attempt} of ${attempts} failed, retrying in ${waitMs / 1000} s.`);
   await wait(waitMs);
   ```

   The behaviour and the log lines stay exactly as specified.
2. **The break fails four tests, not three.** With `isConnectionFailure` returning `false`, test 6 ("never logs the
   output…") also fails: its run returns `false` where it expects `true`. Expect tests **1, 3, 4 and 6** to fail; that
   is correct, not a reason to stop.
3. **Labels:** they already exist in the repository; never run `gh label create`. Use `--label fix --label area:api
   --label area:docs` (the PR touches `setup.md`) and `--assignee @me`, as recent PRs do.
4. **The PR body:** say "the database" instead of naming the provider (public text names no hosting provider), and
   drop the last line, "Expected PR number: #162."

Expected, not a deviation: `npm run format` will rewrite the escaped quotes (`'Can\'t …'` → `"Can't …"`) and wrap the
long lines; run it before `format:check` and before the commit.
