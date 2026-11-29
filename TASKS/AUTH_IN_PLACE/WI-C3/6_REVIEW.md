# WI-C3 — review of PR #164 (head `785570ad`, base `5ead7e23`)

**Verdict: mergeable after a fix round.** The code is sound. The one FAIL is three commit subjects over 50 characters (R12).
State on the head: `CLEAN`, OPEN, and all 10 CI checks pass (`gh pr checks 164`; CodeRabbit skipped).

## R1–R12

**R1 — the role: PASS.**
- Light: `semantic.css:72-79`, `120deg, spark-600 0%, spark-800 60%, spark-900 100%`. Dark: `semantic.css:163-169`, `spark-800 0%, spark-900 55%, spark-950 100%`.
- The role is offered only as `@utility bg-brand-surface { background-image: var(--brand-surface); }` (`tailwind.css:203-205`). There is nothing in `@theme`, and no `--color-brand-surface` anywhere in the source.
- Foundation documents it in §5 (the intro line, the *Surfaces* row, the *Values* row, the verified line and a usage rule) and in §9 (the focus shell).
- The token test can fail:
  - `brand-surface` is in `ROLES`, so key parity covers both themes (`semantic.unit.test.ts:35`).
  - It is kept out of `COLOUR_TOKENS` (`:78-83`).
  - `gradientOf` resolves each stop to hex and checks it against `primitives.css:29-33` (#934791, #5a2a59, #3f1b3e, #260d25) (`:650-672`).
  - The utility test pins the one utility's body and `var(--brand-surface)` used exactly once, and checks there is no `--color-brand-surface` (`:675-685`).

**R2 — the band: PASS.**
- The band is in `FocusLayout.tsx:45-51` only: `main` is `relative isolate` and the band is `absolute inset-x-0 top-0 -z-10 h-36 md:h-75`. `main` padding is `pt-16 md:pt-35` (9 rem / 300 px; the card 4 rem / 140 px into the band).
- Every value is on Tailwind's scale, with no bracketed values.
- `md:justify-center` is gone.
- Stacking: `isolate` makes `main` the stacking context, so the `-z-10` band paints above the page ground and below the in-flow card, and the card stays clickable.
- The header is untouched.
- All five pages get it: `routes.tsx:122` is one `FocusLayout` route holding `/login`, `/register`, `/forgot-password` and `/reset-password`; `routes.tsx:186-190` is `/change-password` with `actions={<SignOutButton />}`.
- `aria-hidden="true"`, no text. The test covers 3 of the 5 pages; that is enough, because the band lives in the layout.

**R3 — the sign-in chunk: PASS.**
- Nothing under `pages/site/public` or `pages/site/shell` imports `features/auth` or `auth/views`. The only links are the existing type import and lazy `import('../auth/in-place/InPlaceSignIn')` in `SignInBody.tsx:4,10`.
- `views/authWay.tsx:4` imports types from `public/signInView`. That is the allowed direction (auth → public, types only).
- The report says `check:build` passed. CI's `build` job is green.

**R4 — one arrangement, no fork: PASS.**
- The views live in `views/`; the old `in-place/` copies are deleted, and `PrivacyLine` was moved at 100% similarity.
- `WayButton` (`authWay.tsx:22-42`) gives a `Link` on a page and a `button` with `disabled` in the overlay.
- `pageWays.ts:15-18` goes only through `nextSearch` → `returnUrlOf`, so there is no new return path. The unit test covers an off-site `next` being dropped (`pageWays.unit.test.ts:20-22`).
- `InPlaceSignIn` before and after, line by line:
  - Every old `go(view[, focus])` maps to `ways(view, focus)` → `go(next, focus)` (`InPlaceSignIn.tsx:70-75`), with `'form'` kept for «Sign in with this email» (`RegisterView.tsx:31`).
  - `disabled={busy}` is kept on the form's forgot link, the foot and the register outline. The `inert={busy}` wrapper around Google is kept (`:81`).
  - Email and `onEmailChange` are passed through as before. `focusPassword={focusForm}` and `key={view}` are kept.
  - The A1 effect and `switchTo` ref are untouched.
  - The variants, sizes and `px-0` match the old ones.
- One difference: Google's refusal button now also gets `disabled: busy`. Before, it was only `inert`. This is harmless, see N2.

**R5 — finding 234: PASS.** `SignInForm.tsx:37` is now `self-start`. One form serves both places, and tests hold it on the page, in the overlay and in the form.

**R6 — the pages' details: PASS.**
- Google's refusal offers an outline «Forgot password?» to `/forgot-password?next=…` (`GoogleSignIn.tsx:16-20`; test `authPages…:232-250`).
- «Sign in with this email» is an outline `Link` keeping `next` (`RegisterView.tsx:30-34`; test `:380-384`).
- `AuthFoot` is start-aligned under a `border-t` rule (`AuthFoot.tsx:19`).
- `PrivacyLine` opens `target="_blank" rel="noopener"` with an `sr-only` new-tab note (`views/PrivacyLine.tsx:15-23`).
- Kept: the owners' note (`RegisterPage.tsx` CardFooter), the idle notice and `AuthWayBack` on both pages.

**R7 — finding 233: PASS.**
- There is one switch now. `ForgotPasswordCard.tsx:28-44` holds only a `step` state from `onStep`, the `StepHeader` and `ForgotPasswordSteps` inside `CardContent`.
- The titles are right: `sent` → `sentTitle`, `linkOpen` → `linkOpenTitle`, everything else → `title`. Only `request` has a description.
- `LinkSent` is gone and `LinkSentLines` stays. Its two remaining importers (`ForgotPasswordSteps.tsx:8`, `SetPasswordByEmail.tsx:4`) are valid.
- `LinkOpen.tsx:16` is now a plain `div flex flex-col gap-2` (G1). The overlay's `linkOpen` step wraps it in `flex flex-col gap-4` with the description (`ForgotPasswordSteps.tsx:96-107`).
- The props (`signInLink`, `contactLink`, `resetPasswordLink`) are unchanged. `ForgotPasswordPage` is not in the diff.
- `RecoveryLoading` and `RecoveryRetry` are still used by `ResetPasswordCard`.

**R8 — finding 236's claim: PASS (true, not made worse).**
- In `git show 5ead7e23:…/ForgotPasswordCard.tsx`, the only focus handling was `focusEmail`, set on «enter email again». When the form gave way to `LinkSent` after a request, nothing moved the focus, so it was lost before too.
- The new card does the same: `again` → `focusEmail` in the steps (`ForgotPasswordSteps.tsx:46,62-63,85-86`).

**R9 — copy: PASS.**
- `auth.signIn.newHere` is in both languages (`arabic/auth.ts:50`, `english/auth.ts:61`). `site.signInPrompt.newHere` is removed from both, and `auth.signIn.noAccount` is removed from both. A grep finds no remaining reader of any of them.
- `LinkSent`'s keys (`sentMessage`, `useAnotherEmail`) are still read by `ForgotPasswordSteps.tsx:74,90`, so no key is orphaned.
- No new hardcoded text.

**R10 — tests: PASS.**
I traced three breaks:
1. `self-start` → `self-end` fails `toHaveClass('self-start')` in all three places.
2. Dropping `linkRefusedAction` leaves the alert with no link, so `getByRole` throws (`authPages…:245`).
3. Removing `aria-hidden` or `bg-brand-surface` makes `querySelector('.bg-brand-surface')` return null, or the attribute assertion fails (`:105-110`).

Also checked:
- The privacy-line test is stronger: on top of the exact text it now checks `target`, `rel`, the new-tab name and the class (`:339-353`).
- The `VITE_GOOGLE_CLIENT_ID=''` stub in `beforeEach` (`:60`) makes local match CI, which has no client id. The Google test sets it again with `CLIENT_ID`, so the stub hides nothing.
- No production code is used only by a test: `AuthWayTarget` is used by `pageWays`, and the `focus` parameter by the overlay.

**R11 — accessibility and RTL: PASS (from code; no browser run here).**
- Each page keeps one `h1` (`CardTitle`/`StepHeader`), and the views add no headings.
- The band is `aria-hidden`, with `main` as the only landmark it touches.
- The forgot link sits after the password and before the submit; tests check the DOM order.
- Only logical or symmetric classes are used (`self-start`, `inset-x-0`, `border-t`), and CI's `check:classes` passes.
- In English, `self-start` goes left. The 120° gradient is not mirrored, by decision (foundation §5 usage rule).

**R12 — docs and commits: FAIL (commits only).**
- Docs pass:
  - `auth.md` has the behaviour ("The pages"), the web decision, the code map (`views/` and `in-place/`), the history line, and the open findings 235 and 236.
  - Findings 233 and 234 are *Resolved* with "Resolved in #164", and moved to *Resolved* in the index.
  - 235 and 236 are in the standard form (Status, Evidence, Resolves when) and listed under *Open*.
  - Nothing is claimed that is not built.
- Bodies are present, with no tool attribution and no `fixup!`.
- **Three subjects exceed 50 characters.** `git log --format=%s 5ead7e23..HEAD | wc -L` gives 54, and every one of the last 150 subjects on `main` is ≤ 50:
  - `526de738` `feat(auth): draw the brand band behind the focus shell` (54)
  - `4e42135c` `refactor(auth): share the sign-in views by their ways` (54)
  - `ed64b449` `feat(auth): give the pages the overlay's arrangement` (52), which is also the PR title.
- **Fix:** reword them, bodies unchanged, with `git rebase -i` reword or a scripted `filter-branch --msg-filter`. For example:
  - `feat(auth): draw the brand band in the focus shell` (50)
  - `refactor(auth): share sign-in views by their ways` (50)
  - `feat(auth): give the pages the overlay's layout` (47)

  Then force-push with lease, retitle the PR, and wait for CI green.

## Findings outside R1–R12
- **N1 (small): an error-state or empty-state page can put text on the brand surface.**
  - `SiteRouteError` → `RetryState` → `StatusPage` (`shared/routing/states/StatusPage.tsx:6`) renders inside `FocusLayout`'s `Outlet` without a card. It is a vertically centred `flex-1` column, starting after the new `pt-16` / `md:pt-35`.
  - On a short desktop viewport (for example 1366×650), its `h1` and body text would start about 185 px down, inside the 300 px band.
  - That is muted text on the berry, against foundation §5's "a brand surface carries no text and no control", and with no contrast pair.
  - Nobody checked it: it only shows on a failed lazy load or when offline.
  - Fix, choose one: put the error state in a card on the focus shell, or record a finding.
- **N2 (nit): Google's refusal button is now also `disabled` while busy** (`GoogleSignIn.tsx:17`, through `ways`), on top of the `inert` wrapper (`InPlaceSignIn.tsx:81`). This is harmless, because busy is false once a refusal shows. It is the one line-level change in the overlay's behaviour.
- **N3 (nit): the forgot page's first paint is always titled `words.title` with no description** (`ForgotPasswordCard.tsx:28`). `onStep` reaches it only in a `useEffect`. When the flow's query is already cached (for example on returning to the page in "sent"), the header flashes the wrong title or description for a frame before it corrects. Old code read the flow directly. Fix if wanted: have the card start from the flow's current kind, or let the steps report through a layout effect.

## Not checked
- No browser, Chrome or axe run. Per the prompt, read-only and no server. The band's measured sizes, the visual overlap at 390, 768, 1024 and 1440, both themes, and the moved link's look are the report's claims, as are the 60 shots in `Downloads\c3-shots\`. I did not open them.
- No local lanes or breaks run. The breaks were traced by reading.
- N1's real rendering on short viewports.
