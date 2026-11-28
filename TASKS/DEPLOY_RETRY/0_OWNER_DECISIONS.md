# DEPLOY_RETRY — the owner's decisions

- **2026-11-28 — the item:** the deploy's migration step (`apps/api/scripts/migrateOnDeploy.ts`) retries a database
  connection failure before it fails the deploy. Cause: on 2026-11-27 Vercel failed on 6b75df3b (#161, docs only) with
  Prisma P1001 at the migration step; the owner's Redeploy on 2026-11-28 passed (09:29 UTC).
- **D1 — what is retried:** connection failures only, read from Prisma's output: **P1001** (can't reach the server) and
  **P1002** (reached, timed out). Any other failure fails the deploy at once, as today.
- **D2 — attempts and waits:** **4 attempts** in all; waits **5 s, 10 s, 20 s** between them (35 s at worst).
- **D3 — tests:** the decision (is this output a connection failure?) and the retry loop are functions in the script
  itself, with unit tests and a break seen failing; the loop receives its run and its wait from `main` (the platform
  seams), no parameter only tests use.
- **D4 — the executor:** **OpenCode** (not Claude Code: Saturday, the company's day off; spare the renewed Claude
  quota). Two phases: phase 1 writes `2_PLAN.md` and stops; the supervisor checks it and the owner approves; phase 2
  builds. `lint`, `typecheck` and `format:check` after every commit; the full verification before the push; commit
  message and PR body written as files. No Claude review (small; no schema, money or auth); the supervisor verifies the
  code.
- **D5 — `test:api` locally:** not run locally; CI runs it (the change touches no code that lane exercises) — **the
  owner approved, 2026-11-28.**
- **Launch:** the owner launches OpenCode himself, interactive, in `app`.
- **2026-11-28 — the plan approved by the owner** («موافق عالاتنين»), with the four corrections of
  `2b_SUPERVISOR_REVIEW.md`; phase 2 in OpenCode's same session.
- **Files:** `apps/api/scripts/migrateOnDeploy.ts`, `apps/api/scripts/migrateOnDeploy.unit.test.ts`,
  `docs/development/setup.md` (the "Migrations, on production deploys only" bullet). Expected PR **#162**.
- **Note for the merge:** it changes the production deploy path; the first deploy after the merge is its first real
  run.
