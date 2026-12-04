# COLD_START — fix round on #166 (the owner: «نعم، صلّحها الآن», 2026-12-04)

The targeted review (`6_REVIEW.md`) found PR #166 **mergeable**, with three nits. The owner asked to fold all three
into the PR now. Read `6_REVIEW.md` › *Outside the list*, items 1–3. Items 4 and 5 are notes, not this round's.

You are the same worker, resumed headless in `C:\dev\masaha\app-design` on `fix/cold-start` (head
`cc650816e341a11906cd8dca7b5d3f3458e2f2bb`). Every heavy command in the foreground; never end your turn while a run
is pending or before the report's new section is written. Never merge.

## Before anything

`git fetch`, check `HEAD` = `origin/fix/cold-start` = `cc650816…` and the tree clean, then
`git branch backup/cold-start-pre-fix` (local only, never pushed).

## The three fixes — each folded into its own commit

- **F1 → commit 2 (`fix(api): log no request header or address`).** `docs/backend/security.md:152`: remove
  "wherever a line holds them". The bullet says the logger redacts the `cookie`, `authorization`, `masaha-near`
  ([Location](#location)) and `set-cookie` headers, as it said before this PR; nothing else in the bullet changes.
- **F2 → commit 1 (`fix(api): wait for the database as it wakes`).** `docs/backend/conventions.md:345`: the bullet
  must not say *every* `/api/v1` request. Write: "**An `/api/v1` request reads the database first,** for the general
  limit, unless it is answered before it (a CORS preflight, a body the JSON parser refuses, and locally the storage's
  files)." and keep the rest of the bullet as it is. Check `app.ts` for that list before writing it; if the code shows
  another request answered before the limit, name it too.
- **F3 → commit 2.** `apps/api/src/shared/http/requestLogging.api.test.ts`, the 5xx test: every line of that request
  holds exactly the three fields — for each of `linesOf(id)`, parsed, `req` `toEqual`
  `{ id, method: 'GET', url: '/api/v1/bug' }`. Keep the level-50 check, `toHaveLength(2)` and the values check.
  **Break seen failing:** a serializer that also keeps `remoteAddress` (restore from a copy, never `git checkout`).

Commit each fix with `git commit --fixup=<target sha>`, then
`GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash origin/main`. The two subjects and bodies stay as they are; no
`fixup!` survives. If F2's wording makes commit 1's body untrue, say so in the report rather than rewording it.

## Verification

- Light: `format:check`, `check:links`, `check:conflicts`.
- Through `heavy.mjs cold`, foreground, one at a time: `lint`, `typecheck`, and
  `npm run test:api -w @masaha/api -- src/shared/http/requestLogging.api.test.ts` (with F3's break seen failing, then
  passing).
- The full lanes are left to CI: the round changes two document lines and one test's assertions, no production code.
  Say so in the report.

## Push and report

- `git diff backup/cold-start-pre-fix..HEAD` must show only F1–F3. Then
  `git push --force-with-lease origin fix/cold-start` (your own branch only).
- `gh pr checks 166` green on the new head and `CLEAN`.
- Add a **"Fix round (2026-12-04)"** section to `C:\dev\masaha\workspace\TASKS\COLD_START\4_REPORT.md`: the new full
  head sha, the two subjects with their lengths, the diff against the backup (files and lines), F3's break and its
  failure message, what ran locally and what CI judged.
