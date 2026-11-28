# FINDING_230 — the alert's success variant

You work in the git worktree **`C:\dev\masaha\app-design`** (repository GitHub `Basel-Ghonaim/masaha`): Masaha, a
bilingual Arabic / English web platform (npm workspaces: `apps/web`, `apps/api`, `packages/shared`; Node 24). `main` is
**live in production**: every merge deploys. **Another worker is working in `C:\dev\masaha\app` at the same time: never
open, edit, run anything in, or switch a branch of that folder.** Work only in `C:\dev\masaha\app-design`. Work in
**two phases**. Write in English.

## Why
The design system's `Alert` has three variants (`info`, `warning`, `destructive`) and no success. The approved design
draws «تم تغيير كلمة المرور» (the sign-in over a page, after a password reset in another tab) as a success notice, so
the sign-in's `ChangedNotice` fakes one: an `info` alert with a green tick passed as its icon. The owner decided:
`Alert` gets a `success` variant, and that notice takes it. Read
`C:\dev\masaha\workspace\TASKS\FINDING_230\0_OWNER_DECISIONS.md` and
`docs/architecture/findings/230-the-layers-alert-has-no-success-variant.md`.

## Phase 1 — plan only (now)
Read, then write the plan to `C:\dev\masaha\workspace\TASKS\FINDING_230\2_PLAN.md` and **stop**. Change nothing in the
repository in phase 1: no edit, no branch, no commit, no install. The plan lists: every file and the exact change in
each (code as text); the tests added and the break for each; the commands, in order; the two commit messages and the PR
body (as text). Also list, without changing them, any other place in `apps/web/src` that fakes a success notice (an
`Alert` given a tick icon). If anything below is wrong when you read the code, say so under **"Differences"** instead
of improvising.

Read first: `CLAUDE.md`; `docs/development/workflow.md` (Git, the Definition of Done);
`docs/frontend/design-system/foundation.md` §5 (the status roles) and §12 (the inventory; the `feedback` table);
`docs/architecture/findings/README.md` (how a finding is resolved); then the files below.

## Phase 2 — after the message "APPROVED" (later, in this same session)
Do exactly the approved plan, then the verification, the PR and the report.

## The change

### Commit 1 — the variant (`feat(design-system): add a success alert`)
1. **`apps/web/src/shared/design-system/components/feedback/Alert/Alert.tsx`:**
   - in `alertVariants`, add `success: 'border-success bg-success-subtle text-success-subtle-foreground'` (the same
     pattern as the other three, semantic tokens only; no new token, no colour value);
   - in `ICONS`, add `success: CircleCheckIcon` (import it from `../../../icons`, as the others are);
   - the role stays as it is: only `destructive` is `alert`, so `success` is `status`;
   - the component's doc comment: "information, a warning, an error, or a success".
2. **`Alert.component.test.tsx`** (same folder): extend the polite-role test so a `success` alert is a `status`;
   assert a `success` alert shows its own icon (follow the existing icon test's way of checking); add a `success`
   alert to the accessibility (axe) test. **Break:** remove `success` from `ICONS` (or map it to `InfoIcon`) and see
   the icon assertion fail; restore.
3. **The showcase** — `apps/web/src/pages/showcase/sections/feedback/AlertSection.tsx`: add a `success` sample after
   `destructive` (title + description), with its `success` type in `AlertSamples`; `apps/web/src/pages/showcase/fixtures.json`:
   add `success` under the Alert samples in **both** languages, word for word:
   - Arabic: `"success": { "title": "تم حفظ التغييرات", "description": "تظهر ساعات العمل الجديدة في صفحة المساحة الآن." }`
   - English: `"success": { "title": "Changes saved", "description": "The new opening hours now show on the space's page." }`
4. **`docs/frontend/design-system/foundation.md`** §12, the `feedback` table's Alert row: `info, warning, destructive`
   → `info, warning, destructive, success`. Nothing else in that file.
5. **Contrast:** `apps/web/src/shared/design-system/tokens/semantic.unit.test.ts` already checks every `-foreground` on
   its surface (so `success-subtle-foreground` on `success-subtle`, 4.5 : 1) and `success` on `background` and `card`
   (3 : 1), in both themes. Confirm it in the plan by naming the lines; **do not change that file.**

### Commit 2 — the notice (`fix(auth): show the changed notice as success`)
6. **`apps/web/src/pages/site/auth/in-place/ChangedNotice.tsx`:** `<Alert variant="success">` with no `icon` prop
   (the variant's own tick), and drop the `CircleCheckIcon` import if nothing else uses it. The copy and the
   structure stay as they are.
7. **`apps/web/src/pages/site/auth/in-place/inPlaceSignIn.component.test.tsx`:** where the test finds the changed
   notice (around line 484, `getByRole('status')` with "Your password was changed"), also assert that element has
   `data-variant="success"`. **Break:** put `variant="info"` back in `ChangedNotice` and see it fail; restore.
8. **Finding 230:** resolve it as `docs/architecture/findings/README.md` says (status `Resolved`, a dated resolution
   line naming the PR as `#PRNUM`: the owner decided a success variant; the changed notice takes it), and move its
   line in the index from Open to Resolved.

## Hard limits
- Touch only the files above. Stage by path, never `git add -A` / `git add .`. No other change, no refactoring, no new
  dependency, no new design token, no colour or CSS outside the design system.
- Every user-facing string goes through the copy catalogue (the showcase's text is in `fixtures.json`, both languages).
- No tool attribution anywhere: no `Co-authored-by` trailer, no "generated with", in commits, the PR or files.
- Never push to `main`, never merge, never force-push. The owner merges.
- Never read or print a secret (`apps/api/.env`, any `*_URL` or password value).
- Commit messages from files (`git commit -F <file>`, the files in `C:\dev\masaha\workspace\TASKS\FINDING_230\`),
  subject ≤ 50 characters, each with a short plain body saying what and why.
- `#PRNUM` is replaced with the real PR number just before the push: the next number is the larger of
  `gh pr list --state all --limit 1` and `gh issue list --state all --limit 1`, plus one (expected **#163**: another
  worker may open #162 first — check right before you push). Fold the replacement into commit 2 with
  `git commit --amend --no-edit` (it is the last commit).
- Run heavy commands (lint, typecheck, the test lanes, the build) **one at a time, in the foreground**; never end your
  turn while one is running or before the report is written. A command killed for memory: retry it once, then let CI
  judge and say so in the report.
- Your context: at **75 %**, stop at a safe point and write `C:\dev\masaha\workspace\TASKS\FINDING_230\3_HANDOFF_STATE.md`
  (branch, head sha, `git status`, done / not done, the exact next step), then stop.

## Verification (phase 2, from `C:\dev\masaha\app-design`, all must pass)
1. `git status` clean, then `git fetch origin` and `git switch -c feat/alert-success origin/main`.
2. Commit 1's change; run `Alert.component.test.tsx` alone; do its break; restore. Commit it.
3. Commit 2's change; run `inPlaceSignIn.component.test.tsx` alone; do its break; restore. Commit it.
4. `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run check:classes`, `npm run check:links`,
   `npm run check:conflicts`, `npm run test:unit`, `npm run test:component`. All must pass. `npm run format` fixes
   formatting (fold the fix into the commit it belongs to). Any other failure: fix it within the limits, or stop and
   report. `test:api` is not run locally (no API code changes): CI runs it.
5. Check: `git log origin/main..HEAD --format=%s` shows the two subjects; `git log origin/main..HEAD --format=%(trailers)`
   prints nothing; `git diff --stat origin/main..HEAD` lists only the files above.
6. Replace `#PRNUM`, amend commit 2, run `format:check` and `check:links` again. Push `feat/alert-success`, open the PR
   (`gh pr create --title "feat(design-system): add a success alert" --body-file <file>`; the body plain prose: what,
   why, the finding, the tests and breaks, the checks run).
7. Wait for CI, bounded: `gh pr checks <n>` every 2 minutes, at most 25 times; a network error or "no checks reported"
   is not a failure. Expected: every check passes and `gh pr view <n> --json mergeStateStatus` says `CLEAN`.
8. `git switch --detach origin/main`. Write `C:\dev\masaha\workspace\TASKS\FINDING_230\4_REPORT.md`: the PR number and
   URL, the head's full sha, each check's result, each break and what failed, the places listed in the plan, anything
   that did not go as planned. Then stop.
