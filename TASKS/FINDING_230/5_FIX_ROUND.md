# FINDING_230 — fix round on PR #162 (the owner's word, 2026-11-28)

One point, folded into commit 1. Work in `C:\dev\masaha\app-design` only (never `C:\dev\masaha\app`: another worker
uses it). Every rule of `1_PROMPT.md` still holds, except that this round **may** push with `--force-with-lease` to
`feat/alert-success` only.

## The point
The showcase's Alert group caption still names three kinds, though the group now shows a fourth (success). In
`apps/web/src/pages/showcase/fixtures.json`, the Alert samples' `caption` (around lines 285 and 1217 of the PR head):
- Arabic: `"معلومة، تحذير، خطأ"` → `"معلومة، تحذير، خطأ، نجاح"`
- English: `"Information, warning and error"` → `"Information, warning, error and success"`

Nothing else.

## Steps (from `C:\dev\masaha\app-design`)
1. `git status` clean; `git fetch origin`; `git switch -c feat/alert-success origin/feat/alert-success` (or
   `git switch feat/alert-success` and `git reset --hard origin/feat/alert-success` if the local branch exists and
   has nothing unpushed — check `git log origin/feat/alert-success..feat/alert-success` is empty first).
2. Backup: `git branch backup/alert-success-pre-fix` (local only, never pushed).
3. Edit the two lines. `npm run format:check` and `npm run check:links`.
4. `git add apps/web/src/pages/showcase/fixtures.json`, then
   `git commit --fixup f199d66e6b9dae699f2a442a0e1de025f4719ca6`.
5. `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash origin/main` (non-interactive: accepts the generated todo). In
   PowerShell: `$env:GIT_SEQUENCE_EDITOR=':'; git rebase -i --autosquash origin/main`.
6. Check: `git log origin/main..HEAD --format=%s` shows exactly the two subjects (no `fixup!`);
   `git log origin/main..HEAD --format=%(trailers)` prints nothing; `git diff backup/alert-success-pre-fix HEAD`
   shows only the two caption lines; `git diff --stat origin/main..HEAD` still lists the same nine files.
7. `npm run format:check`, `npm run lint`, `npm run typecheck`, then the Alert test file alone (from `apps/web`:
   `npx vitest run --project component src/shared/design-system/components/feedback/Alert/Alert.component.test.tsx`).
8. `git push --force-with-lease origin feat/alert-success`.
9. Wait for CI, bounded (`gh pr checks 162` every 2 minutes, at most 25 times; a network error is not a failure):
   every check passes and `mergeStateStatus` is `CLEAN`.
10. `git switch --detach origin/main`. Append a **"Fix round"** section to `4_REPORT.md`: the new head's full sha,
    the two commits' shas, each check's result, the diff against the backup. Then stop. Never merge.
