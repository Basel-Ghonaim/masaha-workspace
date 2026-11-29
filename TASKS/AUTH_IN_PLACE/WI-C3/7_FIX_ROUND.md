# WI-C3 — fix round on PR #164 (from `6_REVIEW.md`, 2026-11-29)

The review: *mergeable after a fix round*; R1–R11 PASS, R12 FAIL (three subjects). This round takes **every** point
(the owner's C11). Work in `C:\dev\masaha\app-design` on `feat/auth-pages-band`. Every rule of
`1_PLAN_AND_EXEC_PROMPT.md` still holds; this round **may force-push with lease to `feat/auth-pages-band` only**.

## Before anything
`git status` clean; `git branch backup/auth-pages-band-pre-fix` (local, never pushed).

## F1 — N1: the focus shell's error state on the brand surface (small, real)
`SiteRouteError` → `RetryState` → `StatusPage` (`shared/routing/states/StatusPage.tsx`) renders in `FocusLayout`'s
`Outlet` without a card: a vertically centred column that, on a short desktop viewport (e.g. 1366 × 650), starts
inside the 300 px band — text on the brand surface, against foundation §5's usage rule.
- **Fix:** on the focus shell, the error state sits in the same card frame as the pages (`w-full md:max-w-md`, the
  layer's `Card`), so nothing but a card ever lies over the band. Propose the smallest change that does it (in
  `FocusLayout`'s route error, not in `StatusPage` itself, which other shells use) and say it in the report.
- **Test:** the focus routes' error state renders inside a card (component lane); **break** it once (no card) and see
  it fail.
- **Chrome:** one shot of the error state on `/login` at 1366 × 650, light, Arabic (offline or a failed lazy load,
  your method), to `Downloads\c3-shots\error-1366-light-ar.png`.
- Fold into commit 2 (`…the brand band…`).

## F2 — N3: the forgot page's first paint titled from the flow
`ForgotPasswordCard` starts its `step` at the default and hears the real one in `ForgotPasswordSteps`' `useEffect`, so
a cached "sent" flow paints a frame with the wrong title / description.
- **Fix:** the card's first render takes the flow's current step (e.g. the steps report it in a layout effect, or the
  card reads the same flow hook's kind for its initial state — your call, with its reason; no second request).
- **Test:** with the flow already in "sent", the card's **first** render shows `sentTitle` (assert right after
  `render`, before any `waitFor`); **break**: back to `useEffect` / the default, see it fail.
- Fold into commit 5 (`…the forgot card on its steps`).

## F3 — R12: three subjects over 50 characters
Reword, bodies unchanged:
- `feat(auth): draw the brand band behind the focus shell` → **`feat(auth): draw the brand band in the focus shell`** (50)
- `refactor(auth): share the sign-in views by their ways` → **`refactor(auth): share sign-in views by their ways`** (50)
- `feat(auth): give the pages the overlay's arrangement` → **`feat(auth): give the pages the overlay's layout`** (47)
Then retitle the PR to the new subject of commit 4: `gh pr edit 164 --title "feat(auth): give the pages the overlay's layout"`.

## N2 — no change
Google's refusal button now also `disabled` while busy (through `ways`): harmless, since busy is false once a refusal
shows. Say it in the report's Fix round section as a known, accepted difference.

## Folding and checks
- Fixes as `git commit --fixup <sha>`, then `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash origin/main`; the three
  rewords in the same rebase (a `reword` via a scripted `--exec`-free method you choose; never an interactive editor
  left waiting). After it: `git log --format=%s origin/main..HEAD` shows six subjects, all ≤ 50, no `fixup!`;
  `git log --format=%(trailers) origin/main..HEAD` prints nothing.
- Each commit still builds alone: `typecheck` and `eslint apps/web/src` on each of the six (as before).
- On the head, through `heavy.mjs c3`, one at a time, in the foreground: `format:check`, `lint`, `typecheck`,
  `check:classes`, `check:links`, `check:conflicts`, `test:unit`, `test:component`, `NODE_ENV=production npm run
  build`, `check:build`.
- `git push --force-with-lease origin feat/auth-pages-band`; CI green on the new head, `CLEAN`.
- Append **"Fix round"** to `4_REPORT.md`: the new head's full sha, the six commits' shas and subjects, F1–F3 with
  their tests and breaks seen failing, N2's note, the checks, the shot, the diff against the backup branch
  (`git diff backup/auth-pages-band-pre-fix HEAD --stat`). Stop the servers by PID. Then stop. Never merge.
