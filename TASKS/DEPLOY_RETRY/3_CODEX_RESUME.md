# DEPLOY_RETRY — Codex takes over phase 2 (2026-11-28)

The first executor (OpenCode) ran out of its quota after phase 1. Its plan is approved. **Phase 2 had not started**
when it stopped (checked by the supervisor: `C:\dev\masaha\app` on `main` 6b75df3b, clean; no `fix/deploy-retry`
branch locally or on `origin`; no open PR). You are Codex and you do phase 2 from the start.

## Read, whole, in this order
1. `C:\dev\masaha\workspace\TASKS\DEPLOY_RETRY\1_PROMPT.md` — the task and every rule (hard limits, verification).
2. `0_OWNER_DECISIONS.md` — D1–D5, all settled (D5: `test:api` is left to CI).
3. `2_PLAN.md` — the approved plan: its code, tests, docs sentence, commit message, PR body and commands.
4. `2b_SUPERVISOR_REVIEW.md` — **four corrections that are part of the plan** (the typecheck fix in the loop, the
   break fails tests 1, 3, 4 and 6, the labels, the PR body's wording). Where it differs from `2_PLAN.md`, it wins.

## Before you act
Check the state yourself: `git status`, `git branch --show-current`, `git ls-remote --heads origin fix/deploy-retry`,
`gh pr list --state open`. If it is not as above (clean `main`, no branch, no PR), stop and write what you found in
`3_HANDOFF_STATE.md` in this folder.

## Then
Do phase 2 exactly as `1_PROMPT.md` › "Verification" and the approved plan say, with the corrections. In addition:
- **`npm run format:check`, `npm run lint` and `npm run typecheck` are mandatory** before the commit and again on the
  commit, never skipped "to save memory". A command killed for memory: retry it once; if it is killed again, stop and
  report — do not push without them.
- Run every heavy command in the foreground, one at a time; never end your turn while one runs.
- If your quota or context runs low, stop at a safe point and write `3_HANDOFF_STATE.md` (branch, head sha,
  `git status`, done / not done, the exact next step).
- End with `4_REPORT.md` as `1_PROMPT.md` says. Never merge, never push to `main`, never force-push.
