# WI-C3 — targeted review of PR #164 (read-only)

You are a **reviewer**, not a builder. Repository: `C:\dev\masaha\app-design` (on `feat/auth-pages-band`, head
`785570ad14f9ba2cc42a300e6eaaa1a1f0a049c8`; base `origin/main` = `5ead7e23`). **Change nothing in the repository**:
no edit, no commit, no branch switch, no push, no server. Read the code with `git`, `gh`, Read, Grep, Glob. Write one
file only: `C:\dev\masaha\workspace\TASKS\AUTH_IN_PLACE\WI-C3\6_REVIEW.md`. Write in English.

## What the PR must do
The owner's decisions: `C:\dev\masaha\workspace\TASKS\AUTH_IN_PLACE\WI-C3\0_DECISIONS.md`; the approved plan
`2_PLAN.md` with `2b_SUPERVISOR_REVIEW.md`; the worker's report `4_REPORT.md` (verify its claims, do not trust them).
Project rules: `CLAUDE.md`, `docs/development/workflow.md` (Definition of Done), `docs/frontend/design-system/foundation.md`.

## Requirements — give each a verdict PASS / WEAK / FAIL, with `file:line` evidence

- **R1 — the role.** `brand-surface` in both themes with exactly the approved stops (light `spark-600 0% → spark-800
  60% → spark-900 100%`, dark `spark-800 0% → spark-900 55% → spark-950 100%`, 120°); offered only as
  `@utility bg-brand-surface` (background-image); no `--color-brand-surface`; documented in foundation; the token test
  pins it and could fail.
- **R2 — the band.** In `FocusLayout` only; under the unchanged header (incl. `/change-password`'s sign-out header);
  `aria-hidden`, no text, behind the content (stacking works: the card is clickable over it); sizes as planned
  (9 rem / 300 px; the card 4 rem / 140 px into it), on Tailwind's scale, no bracketed values; all five pages.
- **R3 — the sign-in chunk.** Nothing under `pages/site/shell` or `pages/site/public` imports `features/auth`
  (`apps/web/scripts/signInChunk.ts` › `SIGN_IN_FREE`); the moved views do not pull the chunk into a first download.
- **R4 — one arrangement, no fork.** The views in `pages/site/auth/views/` serve both places through "ways"; nothing
  copied. On the pages every way is a link that keeps `next` only through the existing safe path (`nextSearch` /
  `returnUrlOf`) — **no new return path, no open redirect**. In the overlay the behaviour is unchanged: the busy hold
  (N-1), the email carried between views, the focus targets, A1. Compare `InPlaceSignIn` before/after line by line.
- **R5 — finding 234.** «نسيت كلمة المرور؟» at the field's start in both places.
- **R6 — the pages' details (decision 5).** Google's "already linked" refusal offers «نسيت كلمة المرور؟» to
  `/forgot-password` with `next`; register's «سجّل الدخول بهذا البريد» an outline link keeping `next`; the overlay's
  foot; the privacy line opening a new tab, said to assistive technology; the owners' note kept on register; the
  idle-session notice and `AuthWayBack` kept.
- **R7 — finding 233.** `ForgotPasswordCard` on `ForgotPasswordSteps`, one switch; per-step titles right; `LinkSent`
  gone with no dangling import or copy key; `LinkOpen` without the stray card padding (G1) and the overlay's link-open
  step still right; the card's props and `ForgotPasswordPage` unchanged in contract.
- **R8 — finding 236's claim.** The report says the forgot page lost focus on a step change **before** this PR too.
  Check it in the old `ForgotPasswordCard` (`git show 5ead7e23:…`). If this PR made it worse, FAIL.
- **R9 — copy.** Every string in the catalogue, both languages; `auth.signIn.newHere` moved, `auth.signIn.noAccount`
  removed with no remaining reader; no orphan key left by `LinkSent`'s removal (or say which remain and whether used).
- **R10 — tests.** Each new test can fail for the reason it names (trace two of the report's breaks yourself); the
  changed privacy-line test is not weaker; no test only passes because of a stub that hides behaviour; no production
  code only a test uses.
- **R11 — accessibility and RTL.** Heading order on each page, the landmarks, the band not announced, the moved link's
  order in the form (after the password, before the submit), logical classes only (no physical direction classes),
  English LTR correct.
- **R12 — docs and commits.** `docs/features/auth.md` (behaviour, web decisions, code map, history), foundation,
  findings 233 / 234 resolved with `#164`, 235 / 236 recorded in the right form and in the index, nothing claimed that
  is not built; commits Conventional, **subject ≤ 50 characters**, with a body, no tool attribution, no `fixup!`.

## Output — `6_REVIEW.md`
1. A one-line verdict: *mergeable*, *mergeable after a fix round*, or *not mergeable*.
2. R1–R12, each: verdict, evidence (`file:line`), and for WEAK / FAIL the exact fix.
3. Findings outside R1–R12, each with severity (serious / small / nit) and `file:line`.
4. What you could not check.
Be precise and brief. Do not restate the plan. Stop when the file is written.
