# WI-C3 — report: the full sign-in pages, the band and one arrangement of the forms

## 1. The pull request

**#164**, https://github.com/Basel-Ghonaim/masaha/pull/164, `feat/auth-pages-band`, cut from `origin/main` =
`5ead7e23`. Head **`785570ad14f9ba2cc42a300e6eaaa1a1f0a049c8`**. CI is green on that head (11 checks; CodeRabbit
skipped) and GitHub shows `CLEAN`. Labels: `feat`, `area:web`, `area:design-system`, `area:docs`. Assigned to the
owner. Not merged.

## 2. The commits

1. `9c93fa48` feat(design-system): add the brand surface role — `semantic.css` (both themes), `tailwind.css`
   (`@utility bg-brand-surface`), `semantic.unit.test.ts`, foundation §5.
2. `526de738` feat(auth): draw the brand band behind the focus shell — `FocusLayout`, the band's test, foundation §9.
3. `4e42135c` refactor(auth): share the sign-in views by their ways — `views/` (moved `SignInFormView`,
   `RegisterView`, `PrivacyLine`; new `authWay`, `pageWays` and its test, `GoogleSignIn`, `AuthFoot`),
   `InPlaceSignIn`, the copy key `auth.signIn.newHere`.
4. `ed64b449` feat(auth): give the pages the overlay's arrangement — `SignInPage`, `RegisterPage`, `SignInForm`
   (`self-start`, 234), the removal of `auth.signIn.noAccount`, the page, form and overlay tests.
5. `237b848a` refactor(auth): build the forgot card on its steps — `ForgotPasswordCard` on `ForgotPasswordSteps`,
   `LinkSent` removed, `LinkOpen` without its stray card padding (G1), the card and forgot-page tests (233).
6. `785570ad` docs(auth): record the pages' band and arrangement — `auth.md`, findings 233 and 234 resolved, 235 and
   236 recorded, the index.

`#PRNUM` was replaced with `#164` in each commit's own tree (filter-branch) just before the push.

## 3. What was run

Every heavy command went through `heavy.mjs c3`, one at a time, in the foreground. Lanes and checks on the head's
code (the head differs from the tested tree only by finding 236's docs and the PR number in the docs; both were
rechecked with `format:check` and `check:links`):

| Check | Result |
|---|---|
| `format:check`, `check:classes`, `check:links`, `check:conflicts` | clean (links: 2839 in 236 documents) |
| `lint`, `typecheck` | clean on the head, and on each of the six commits (web typecheck + `eslint apps/web/src`) |
| `test:unit` | shared 383, API 930, web 1485 — all passing |
| `test:component` | 2283 passing, 354 files |
| `NODE_ENV=production npm run build` + `check:build` | passing; the sign-in chunk stays off the public pages and the shell; the built CSS has `bg-brand-surface` and both gradients |
| CI on `785570ad` | build, check:classes, check:conflicts, check:links, format:check, lint, test:api, test:component, test:unit, typecheck — all pass |

**Not run locally:** `test:api` (no API change; CI ran it, passing).

**Chrome** (headless over CDP; servers on 3323 and 5323 against `masaha_dev`; axe-core from the repo):
- Five pages × 1440 and 390 × ar and en × light and dark, plus 768 and 1024 in Arabic, both themes: **60 shots,
  axe clean on all 60**. Measured on each: band 300 px (144 px below 768), the card 140 px (64 px) into it,
  centred, band `aria-hidden="true"`, gradient as specified per theme, no sideways scroll.
- The forgot page from request to "sent" (1440 light ar, 390 dark en): title «تفقّد بريدك الإلكتروني» / "Check
  your email", the overlay's lines, «استخدم بريدًا آخر» as a link under the resend; axe clean.
- The sign-in over `/spaces/pal-hub` (1440 and 390, light ar): «نسيت كلمة المرور؟» under the password at its start;
  axe clean.
- `/change-password` reached by answering the session's refresh with a pending-password session (CDP `Fetch`):
  nothing written to the database.
- Shots: `C:\Users\basel\Downloads\c3-shots\` (64 files, `<page>-<width>-<theme>-<lang>.png`, the flows as
  `forgot-sent-…` and `overlay-signin-…`), never in the repository.
- Servers stopped by PID (23724 vite, 26228 API); ports 3323 and 5323 checked free; no headless Chrome left.

## 4. Breaks — each new test seen failing first

Each break applied to the file (a copy kept), the lane run, the file restored from the copy:

| Break | Failed |
|---|---|
| dark stop `spark-900` → `spark-700` | the brand surface › dark: approved steps |
| `--color-brand-surface` added to `@theme` | the brand surface › only a background |
| dark `--brand-surface` key renamed | key parity (2) + the dark gradient |
| `forgot` → `/reset-password` in `pageWays` | pageWays › forgot; › carries the return page |
| `next` dropped in `pageWays` | pageWays › carries the return page |
| band's `aria-hidden` removed | the brand band × 3 pages |
| band's `bg-brand-surface` removed | the brand band × 3 pages |
| `self-start` → `self-end` in `SignInForm` | the sign-in page's arrangement; `SignInForm` › at its start; the overlay › at its start |
| `AuthFoot` without its rule | the sign-in page's arrangement; the register page's foot |
| `newHere` back to "No account?" | the sign-in page's arrangement |
| `linkRefusedAction` dropped in `GoogleSignIn` | the sign-in page › Google's refusal |
| «Sign in with this email» as `link` | the register page › taken email (outline) |
| the card's title fixed to `words.title` at "sent" | the forgot page › the link sent, titled by its step |
| «Use another email» as an outline, full width | the forgot page › the link sent |
| the open link's line dropped from the steps | `ForgotPasswordCard` › the open link's line |
| `LinkOpen` back in card content | `ForgotPasswordCard` › the open link's line, its ways |

Existing test changed by a decision: `authPages` › the privacy line (decision 5): it asserted the page's own caption
line; it now asserts the overlay's line (to `/privacy`, new tab, `noopener`, the new-tab note read, `body-sm`). Two
existing cases were strengthened, not changed in meaning: the form's forgot link (order + start) and the taken
email's sign-in (outline).

## 5. Problems met

- **Memory.** Free memory sat between 1 and 3.8 GB for long stretches (CapCut ~2.3 GB, WSL ~1.2 GB once Docker ran).
  The grant script waited; a first queued token test was stopped by Claude Code's low-memory guard before it ran.
  Resumed on the owner's word once 6.5 GB was free; the Chrome pass waited 7 tries for its grant, then ran.
- **Docker was not running** (the database for the API). Started Docker Desktop and `masaha-postgres-1`; left
  running.
- **The token test's helper** first passed `var(--spark-…)` to `painted`, which takes a token name: fixed to
  `resolveValue` before any break.
- **The page's Google test** could not find Google's button: the local `.env` holds a client id, so earlier tests in
  `authPages` started loading Google's real script, which never answers, and the fake waited behind it. Fixed as the
  overlay's test file does: `VITE_GOOGLE_CLIENT_ID` stubbed empty in `beforeEach`, `vi.unstubAllEnvs()` and
  `clearGoogle()` in `afterEach`.
- **`check:classes`** refused a test's `border-(--card-border)` class string (an arbitrary value outside the layer);
  the outline assertion reads `bg-card` and not `underline` instead.
- **The commits.** The earlier `git mv` of the three views stayed in the index, so the first commit took the moves
  with it, which would have left `InPlaceSignIn` importing missing files at that commit. Nothing was pushed:
  `git reset --mixed origin/main` and the six commits redone by path, the three mixed files (foundation, `authPages`
  test, the auth copy) staged in their intermediate versions from copies. Each commit then lint- and type-checked.

## 6. What behaved unexpectedly

- **The forgot page drops the focus to `body` once the link is sent** (both runs). The same before this PR: the card
  never moved the focus on a step change; the overlay does. Recorded as **finding 236**, not fixed (the plan's Review
  Focus said so).
- The Chrome pass measured «نسيت كلمة المرور؟» 13 px inside the password field's edge (the field's border and inner
  padding); seen in the shots as aligned at the start.
- No browser pane exists in this session: the prompt's "the browser pane shown before any layout or axe check" could
  not be met; the pass ran headless over CDP.

## 7. Early conflict check

`gh pr list --state open`: only #164. Nothing to check against.

## 8. Departures from the prompt and the plan

- **Chrome without a pane** (§6): headless CDP, as the project's screenshot method describes.
- **`/change-password`** was reached through an intercepted refresh answer rather than a real account with a
  temporary password, so the pass wrote nothing to the database.
- **768 and 1024** captured for all five pages in Arabic, both themes (the supervisor's note asked for 768 once per
  theme).
- **Finding 236** recorded beside 235 (the plan named 235 only; 236 is the Review Focus item the plan said to record
  if seen).
- **`ForgotPasswordCard`'s per-step titles** stay written twice (the card and `pages/site/public`'s overlay heading),
  as the plan stated: `pages/site/public` may not import the `sign-in` chunk.
- The PR title is commit 4's subject (the item's main change), not commit 1's.

Docker Desktop and the database container are left running.

## Fix round (from `6_REVIEW.md` / `7_FIX_ROUND.md`, 2026-11-29)

### 1. The pull request

#164, new head **`7a54c69963f252a9336e5052cea1d3ebacf59a42`**, force-pushed with lease over `785570ad`. CI green on
that head (11 checks; CodeRabbit skipped), GitHub `CLEAN`. Retitled
`feat(auth): give the pages the overlay's layout`. The PR description is updated to the final state, and one
"Review fixes" comment is posted. Backup before the round: local branch `backup/auth-pages-band-pre-fix` (=
`785570ad`, never pushed). Not merged.

### 2. The commits

| sha | subject (length) |
|---|---|
| `9c93fa481e8969b05e9ccd891cff320c5369fa10` | feat(design-system): add the brand surface role (47) |
| `86840342801583937e901572356740881e495edc` | feat(auth): draw the brand band in the focus shell (50) |
| `d8037ce10f332dcecee78070bf34c9825f11b885` | refactor(auth): share sign-in views by their ways (49) |
| `407d0a94ab492811cd02a4e289da1c91b9251a4e` | feat(auth): give the pages the overlay's layout (47) |
| `bad9d1e492174dc4c4c83052bb1be4ae44914cca` | refactor(auth): build the forgot card on its steps (50) |
| `7a54c69963f252a9336e5052cea1d3ebacf59a42` | docs(auth): record the pages' band and arrangement (50) |

No `fixup!` left, and `git log --format=%(trailers)` prints nothing. The bodies are byte-identical to before the
round (diffed). How it was done: `git commit --fixup` for F1 (→ commit 2) and F2 (→ commit 5), then
`GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash origin/main`, then the three rewords through
`git filter-branch --msg-filter` (a `sed` on line 1 only; no editor), `refs/original` deleted.

### 3. The fixes

- **F1 — N1, the focus shell's error state** (→ commit 2). The smallest change: a new `shell/FocusRouteError` that
  wraps the unchanged `SiteRouteError` in the layer's `Card` (`w-full md:max-w-md`). It is the `ErrorBoundary` of
  both focus route groups in `routes.tsx` (the guest pages and the forced change). `StatusPage` and `SiteRouteError`
  are untouched, so the other shells are unchanged. Foundation §9's focus-shell line says the error state sits in
  the card frame.
  - *Test:* `pages/site/shell/focusRouteError.component.test.tsx` renders the real site routes at `/login` with a
    sign-in page that throws (`vi.mock`). The error's title lies inside `[data-slot="card"]` with `md:max-w-md`, its
    retry is there, and there is no footer.
  - *Break:* `FocusRouteError` returning the bare `SiteRouteError` → that test failed.
  - *Chrome:* `/login` at 1366 × 650, light, Arabic. The sign-in page's module request was failed over CDP (`Fetch.failRequest`), so the boundary rendered (it reads it as offline). Result: the card 140 px into the band, no text in `main` outside the card, axe clean. Shot: `Downloads\c3-shots\error-1366-light-ar.png`.
- **F2 — N3, the forgot card's first paint** (→ commit 5). `ForgotPasswordCard` takes its initial step from
  `useForgotPasswordFlow()`'s `kind` (`useState(() => flow.kind)`): the same query key and cache entry, so no second
  request. Later steps are still heard from the steps' `onStep`.
  - *Why not a layout effect in the steps:* it would also hide the wrong frame in the browser, but it changes the
    overlay's step timing too, which drives the overlay's focus moves. The initial state touches only the card, and
    its first render is right by construction, not by timing.
  - *Test:* in `ForgotPasswordCard.component.test.tsx`, the cache is seeded at "sent", and a sibling's layout effect
    records the `h1` of the card's first commit. Layout effects run before any passive effect can draw again, so
    this is right after `render` with nothing awaited. It expects `['Check your email']`.
  - *Break:* the initial step back to `'loading'` → that test failed.
  - *Tried and dropped:* a `renderToString` first-render test. A hook in the tree has no server snapshot, so it
    failed for that reason, not for the title.
- **F3 — R12.** Three subjects reworded as listed (50, 49, 47 characters), bodies unchanged. The PR was retitled to
  commit 4's new subject.
- **N2 — no change, a known and accepted difference.** Google's refusal button («نسيت كلمة المرور؟» in its alert)
  is now also `disabled` while a request is under way, because it goes through `ways`. This is harmless: busy is
  false by the time a refusal shows.

### 4. Checks

Run on the head through `heavy.mjs c3`, one at a time, in the foreground (some runs waited for memory, at 1.1–3.8 GB
free, then ran):

| Check | Result |
|---|---|
| `format:check`, `check:classes`, `check:links` (2839 links), `check:conflicts` | clean |
| `lint`, `typecheck` | 0 problems, 0 errors |
| each of the six commits: web `typecheck` + `eslint apps/web/src` | 0 / 0 on all six |
| `test:unit` | shared 383, API 930, web 1485 — all passing |
| `test:component` | 2285 passing, 355 files (the two new tests included) |
| `NODE_ENV=production npm run build` + `check:build` | passing; no sign-in code in the first download, the public pages or the shell |
| CI on `7a54c699` | build, check:classes, check:conflicts, check:links, format:check, lint, test:api, test:component, test:unit, typecheck — all pass |

**Not run locally:** `test:api` (no API change; CI passed it).

**Servers:** only the web dev server was started, for the error shot (the API was not needed). It was stopped by PID,
ports 3323 and 5323 were checked free, and no headless Chrome was left.

### 5. Diff against the backup

`git diff backup/auth-pages-band-pre-fix HEAD --stat`:

```
 .../ForgotPasswordCard.component.test.tsx          | 28 ++++++++++
 .../forgot-password/ForgotPasswordCard.tsx         |  8 ++-
 apps/web/src/pages/site/routes.tsx                 |  7 +--
 apps/web/src/pages/site/shell/FocusRouteError.tsx  | 14 +++++
 .../site/shell/focusRouteError.component.test.tsx  | 63 ++++++++++++++++++++++
 docs/frontend/design-system/foundation.md          |  2 +-
 6 files changed, 116 insertions(+), 6 deletions(-)
```

### 6. Unexpected, and the conflict check

- **Later steps of the forgot card.** The card still hears later step changes in the steps' passive `onStep`
  effect. In the browser, a step change (for example request → sent after submitting) may paint one frame under the
  previous title before the effect lands. The round asked only for the first paint (N3); this is left as is and
  named here.
- **Early conflict check:** `gh pr list --state open` lists only #164, so there was nothing to check against.
