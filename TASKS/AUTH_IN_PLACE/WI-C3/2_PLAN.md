# WI-C3 — plan: the full sign-in pages, the band and one arrangement of the forms

Worker: Claude Code (Opus 5.5, effort medium), worktree `C:\dev\masaha\app-design`, detached at `main` = `5ead7e23`
(checked: tree clean, `HEAD` = `origin/main` after `git fetch`). Branch in phase 2: `feat/auth-pages-band`, cut with
`git switch --no-track -c feat/auth-pages-band origin/main`. Expected PR: **#164** (the last PR is #163, the last
Issue #151).

## 1. Summary

The five pages of `FocusLayout` get a decorative berry → plum band under the header, the card anchored over it,
drawn by a new design-system role, `brand-surface`. The sign-in and register pages are rebuilt on the overlay's own
views (one set, moved to `pages/site/auth/views/`), which take their switches as "ways": a link on a page, a view
switch in the overlay. «نسيت كلمة المرور؟» moves to the field's start in both places (finding 234).
`ForgotPasswordCard` is rebuilt on `ForgotPasswordSteps`: the card keeps its frame (a title per step, its foot), and
its own switch, `LinkSent`, goes (finding 233). No API, schema or dependency.

## 2. Contract

**Scope.** Web and docs only:
1. `brand-surface`, a semantic role in both themes, and its one utility, `bg-brand-surface`.
2. The band in `FocusLayout`: under the header, decorative, behind the content; the card anchored over it at every
   width.
3. One arrangement of the sign-in and register forms for the pages and the overlay; the cards keep their title and
   description, the idle-session notice (sign-in), the owners' note (register) and `AuthWayBack`.
4. `ForgotPasswordCard` on `ForgotPasswordSteps`; the "sent" step in the overlay's words.
5. Tests (component and unit), the docs (auth feature, foundation, findings 233 and 234, the findings index), the copy
   catalogue (one line, both languages).

**Acceptance criteria.**
- From 768 px: the band ≈ 300 px high, the card's top 140 px into it, the card no longer centred vertically. Below
  768 px: a 9 rem band, the card's top 4 rem into it. Hidden from assistive technology (`aria-hidden`), no text,
  behind the content.
- `brand-surface`: light `linear-gradient(120deg, spark-600 0%, spark-800 60%, spark-900 100%)`; dark
  `linear-gradient(120deg, spark-800 0%, spark-900 55%, spark-950 100%)` — the angle and stops are the approved
  canvas's own (`DESIGN\AUTH\p3\canvas\Main.dc.html`, `A-dark.dc.html`). No colour, gradient or arbitrary value
  outside the design system; `check:classes` passes.
- `/login`: Google; on its "already linked" refusal, an outline «نسيت كلمة المرور؟» to `/forgot-password` with `next`
  kept; the form with «نسيت كلمة المرور؟» under the password at its start; the foot «جديد على مساحة؟ إنشاء حساب»,
  start-aligned, a top rule; the idle notice and the way back as today.
- `/register`: Google (with the same refusal action); the form, «سجّل الدخول بهذا البريد» an **outline button** link
  to `/login` with `next`; the overlay's privacy line (body-sm, opening in a new tab, said to assistive technology);
  the foot «لديك حساب؟ تسجيل الدخول», start, a top rule; the owners' note and the way back.
- The overlay: unchanged but for «نسيت كلمة المرور؟» at the field's start.
- `/forgot-password`: the card titled per step (as today), the body `ForgotPasswordSteps`, the foot (the contact and
  back to sign in) as today; "sent" says the overlay's lines and offers «استخدم بريدًا آخر» as the overlay does.
- `/reset-password` and `/change-password`: content unchanged; the band and the anchored card only.
- Every check of §12 green; CI green on the pushed head; `CLEAN`.

**Out of scope.** The reset page's content and its sign-in on its card; the forced change's form; the desk's
«تبديل الموظف»; the overlay's look beyond the moved link; any API, schema, migration or dependency; the home page's
opening (ADR 0022 point 4 names it a brand surface; it may take the role later, not here); carrying the typed email
between the pages (see §5, S3).

## 3. Reading done

CLAUDE.md; `docs/development/workflow.md` (§2 phases and reading, §3); the findings index (open titles; the next
free number is **235**); the prompt; `0_DECISIONS.md` (its "What the code is today" checked against `main`: correct;
one addition — the "sent" words differ only in the control, `LinkSent` an outline full-width «استخدم بريدًا آخر», the
steps a centred link button, with the caller's note); `AUTH_IN_PLACE\0_OWNER_DECISIONS.md`; `DESIGN\AUTH\0_OWNER_DECISIONS.md`
A19, A20; ADR 0022 (point 4) and ADR 0021 by its uses in `auth.md`; masaha-prototype `decisions/auth.md` › P3 and its
two images, `prototype/variants/Space details/inplace.jsx` + `.css`; the canvas `DESIGN\AUTH\p3\canvas\*.dc.html` (the
gradient's angle and stops, the 300 px band, the card at 140 px); findings 233 and 234; `docs/features/auth.md`
(Behaviour, Web decisions, Code map, History); foundation §4, §5, §9, §12 (the logo's place); `docs/frontend/architecture.md`
on the shells. Code: `FocusLayout`, the five auth pages, `AuthWayBack`, `OrDivider`, `nextSearch`, every file of
`in-place/`, `SignInPrompt`, `SignInBody`, `inPlaceHeading`, `signInView`, `features/auth`'s `SignInForm`,
`RegisterForm`, `ContinueWithGoogle`, `ForgotPasswordCard`, `ForgotPasswordSteps`, `ForgotPasswordForm`, `LinkSent`,
`LinkOpen`, `RecoveryRetry`, `RecoveryLoading`, `StepHeader`, `forgotPasswordScreen`; the tokens (`primitives.css`,
`semantic.css`, `tailwind.css`, `themes.ts`, `semantic.unit.test.ts`), `Card`, `Button`; `scripts/signInChunk.ts`;
the affected tests' cases.

## 4. The settled decisions, as they will be built

**D1, D2, D3 — the band** (`pages/site/shell/FocusLayout.tsx`). The header unchanged. `main` becomes
`relative isolate`, and its first child is the band:
`<div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-36 bg-brand-surface md:h-75" />`
(9 rem; 300 px from 768). `main` loses `md:justify-center` and `py-6 / md:py-16`, and takes
`pt-16 pb-6 md:pt-35 md:pb-16` (the card's top 4 rem into the band on a phone, 140 px from 768), keeping
`px-4 md:px-8 md:items-center`. Every value is Tailwind's 4 px scale (foundation §4: "layout is not tokenised"); no
bracketed value. The card keeps `md:max-w-md`. `isolate` keeps `-z-10` behind the card and inside `main`, never under
the page's ground.

**D4 — the role** `brand-surface`.
- *How a gradient fits.* A role is a colour today because Tailwind's `@theme` maps `--color-*` to every colour
  utility. A gradient is not a colour, so it cannot be a `--color-*`; and a role with one use should have one
  utility. The layer already has the pattern: `spark` and `main-action` are roles without a theme colour, offered
  through `@utility` alone, so `text-spark` cannot exist. `brand-surface` follows it:
  - `semantic.css`, in each theme: `--brand-surface: linear-gradient(120deg, var(--spark-600) 0%, var(--spark-800) 60%, var(--spark-900) 100%);`
    (dark: `--spark-800` 0%, `--spark-900` 55%, `--spark-950` 100%), commented as ADR 0022 point 4's brand surface;
  - `tailwind.css`: `@utility bg-brand-surface { background-image: var(--brand-surface); }`, nothing in `@theme`.
  *Reason:* the gradient is one value per theme, so key parity and the token test hold it; one utility, a
  background only, so no text, edge or fill can take it; the page names a role, never `bg-linear-*` with spark steps
  (which `@theme`'s reset makes impossible anyway).
- *Physical angle.* 120° is the canvas's, not mirrored in English: a decorative light falling from the top-left in both
  directions; a logical gradient would need a second rule per direction for no reader's benefit. Stated in foundation.
- *Documented* in foundation §5: a row in *Surfaces and text*, a row in *Values*, a usage rule (decorative, no text,
  never behind data or a form's fields: a card sits over it), and the verified line for its stops; §9 *Shells*: the
  focus shell's band and anchored card. No contrast pair: no text and no control lies on it; the card on it keeps its
  own surface and `card-border`.

**D5 — one arrangement.** The shared views move to **`pages/site/auth/views/`** (they now serve both places;
`in-place/` keeps only what is the overlay's own). The switches become **ways**:
- `views/authWay.tsx`: `type AuthWay = { to: string } | { press: () => void; disabled: boolean }`;
  `type AuthWays = (view: 'signIn' | 'register' | 'forgot', focus?: ViewFocus) => AuthWay`; and `WayButton`
  (`way` + Button's `variant`, `size`, `className`, children): a `Button asChild` around a router `Link` for `{ to }`,
  a `Button type="button"` with `onClick` and `disabled` for `{ press }`.
- `views/pageWays.ts`: `pageWays(search)` → `signIn` `/login`, `register` `/register`, `forgot` `/forgot-password`,
  each with `nextSearch(search)` (pure; unit-tested).
- `views/GoogleSignIn.tsx` (from `InPlaceSignIn`): `ContinueWithGoogle` with `OrDivider` and the refusal's outline
  «نسيت كلمة المرور؟» on `ways('forgot')`. The overlay keeps its `inert={busy}` wrapper around it.
- `views/SignInFormView.tsx` (moved from `in-place/`): takes `ways` instead of `go` / `busy`; `email`,
  `onEmailChange`, `focusPassword` optional (the page passes none); the foot drawn by `AuthFoot`.
- `views/RegisterView.tsx` (moved): `ways` instead of `go` / `busy`; `email`, `onEmailChange` optional;
  «سجّل الدخول بهذا البريد» an outline `WayButton` on `ways('signIn', 'form')`; `PrivacyLine`; `AuthFoot`.
- `views/AuthFoot.tsx`: the foot both views draw (`border-t border-border pt-5`, start-aligned, the question and a
  link-variant `WayButton`), written once instead of twice.
- `views/PrivacyLine.tsx` (moved, unchanged).
- `in-place/InPlaceSignIn.tsx`: builds `ways = (view, focus) => ({ press: () => go(view, focus), disabled: busy })`
  and passes it; its behaviour unchanged (the N-1 hold is `disabled: busy`).
- `SignInPage`: `CardContent` = the idle notice, `GoogleSignIn`, `SignInFormView` with `pageWays(search)` and the
  foot; `CardFooter` = `AuthWayBack`. `RegisterPage`: `CardContent` = `GoogleSignIn`, `RegisterView`; `CardFooter` =
  the owners' note (as today) and `AuthWayBack`.
- `features/auth`'s `SignInForm`: the forgot link's wrapper `self-end` → `self-start` (234, both places).
- Copy: the sign-in foot's question is the overlay's «جديد على مساحة؟» / "New to Masaha?". It moves from
  `site.signInPrompt.newHere` to **`auth.signIn.newHere`** (the auth views own it now), and `auth.signIn.noAccount`
  («ليس لديك حساب؟» / "No account?") goes, its one use gone. Both languages. No other wording changes.

**D6 — the forgotten password's page.** `ForgotPasswordCard` keeps its name and props (`signInLink`, `contactLink`,
`resetPasswordLink`), so `ForgotPasswordPage` is unchanged. Inside: a `step` state heard from `ForgotPasswordSteps`'
`onStep` titles the card (`StepHeader`: loading / unreachable → the title; request → the title and its line;
sent → `sentTitle`; linkOpen → `linkOpenTitle`), `CardContent` holds `ForgotPasswordSteps` (no `sentNote`: a page has
no reason), and `CardFooter` is today's foot. Gone: the card's own switch, its `focusEmail` state, and `LinkSent` (the
component; `LinkSentLines` stays — `SetPasswordByEmail` uses it). `RecoveryLoading`, `RecoveryRetry` and `StepHeader`
stay (the reset card uses them). The open link's line moves from the card's description into the body, as the steps
draw it.
The per-step titles are now written in the card and in `pages/site/public/inPlaceHeading.ts`: one function cannot
serve both, since `pages/site/public` must not import `features/auth` (the `sign-in` chunk rule, `SIGN_IN_FREE`). Four
lines; stated in the code map, not a finding.

**D7 — not changed:** as the prompt lists. **D8:** the docs cite masaha-prototype `decisions/auth.md` › P3.
**D9:** two phases; captures at 1440 and 390; the review is the owner's.

## 5. Stronger decisions

- **S1 — `brand-surface` held by the token test like `spark` and `main-action`.** The role list gains it, and a test
  pins its stops per theme, its one utility (`background-image` only) and the absence of `--color-brand-surface`.
  *Why:* without it a later edit could give it a text utility, or drift its stops from the approved picture. *Cost:*
  one `describe`; the "every colour resolves to a colour" check must skip it (it is a gradient), done by naming it out
  of `COLOUR_TOKENS`. **Recommend: yes** (in the plan).
- **S2 — `LinkOpen` without `CardContent`.** Inside `ForgotPasswordSteps` (the overlay today, and the page's card
  after D6) `LinkOpen` still wraps its buttons in `CardContent`, which adds the card's inline padding a second time:
  the open link's two buttons sit 20 px in from the form's edge in the overlay, and would sit 40 px in on the page.
  A plain `flex flex-col gap-2` div. *Cost:* the overlay's "link open" step changes by that inset (decision 7 says the
  overlay's look stays) — it is a defect of #157, not a look. **Recommend: yes**, as design issue G1 (built only on
  approval).
- **S3 — not built: carry the email from register to `/login` on «سجّل الدخول بهذا البريد».** In the overlay it fills
  the sign-in; on the page the link is a plain route (decision 5), so the user types it again. Router state could
  carry it (never the URL). *Cost:* new behaviour beyond the decisions. **Recommend: not now**; recorded as finding
  235 if the owner agrees.
- No rule of the documents is contradicted: the band is a brand surface (ADR 0022 point 4) with no text and no field on
  it; layout values stay on Tailwind's scale (foundation §4).

## 6. Related findings

- **233** — folded (D6). Resolved, dated, `#PRNUM`.
- **234** — folded (D5, `SignInForm`). Resolved, dated, `#PRNUM`.
- **231** (signing in over a page switches the page's language) — not folded: session/language logic, not the pages'
  look; the decisions keep the session untouched.
- **New, 235** — only if S3 is answered "record it".

## 7. Files

Web (all in `apps/web/src/`):
- `shared/design-system/tokens/semantic.css`, `tailwind.css`, `semantic.unit.test.ts`
- `pages/site/shell/FocusLayout.tsx`
- `pages/site/auth/SignInPage.tsx`, `RegisterPage.tsx`
- `pages/site/auth/views/` — new: `authWay.tsx`, `pageWays.ts`, `pageWays.unit.test.ts`, `GoogleSignIn.tsx`,
  `AuthFoot.tsx`; moved (`git mv`) from `in-place/`: `SignInFormView.tsx`, `RegisterView.tsx`, `PrivacyLine.tsx`
- `pages/site/auth/in-place/InPlaceSignIn.tsx`
- `features/auth/components/sign-in/SignInForm.tsx`, its `SignInForm.component.test.tsx`
- `features/auth/components/forgot-password/ForgotPasswordCard.tsx`, `LinkSent.tsx` (`LinkSent` removed),
  `LinkOpen.tsx` (S2/G1 only), `ForgotPasswordCard.component.test.tsx` (new cases)
- `shared/copy/arabic/auth.ts`, `english/auth.ts`, `arabic/site.ts`, `english/site.ts`
- `pages/site/auth/authPages.component.test.tsx`, `forgotPasswordPage.component.test.tsx`,
  `in-place/inPlaceSignIn.component.test.tsx` (one new case, §9)

Docs: `docs/features/auth.md`, `docs/frontend/design-system/foundation.md`, `docs/architecture/findings/233-…md`,
`234-…md`, `docs/architecture/findings/README.md` (233, 234 to *Resolved*).

No other open item; no file shared with another worker. About 32 files: above the review threshold (workflow §2
phase 7), which decision 9's targeted review covers.

## 8. Design issues (built only on approval)

- **G1 — the open link's buttons inset twice** (S2): `LinkOpen` drops `CardContent` for a plain column.
- **G2 — the band under a long card on a phone.** Register at 390 is taller than the screen; the band (9 rem) only
  heads it, which is the picture's intent. No change proposed; the 390 captures show it.
- **G3 — the forgotten password's foot stays centred** while the sign-in and register feet become start-aligned with a
  rule. The decisions keep "the card's frame"; its foot is two ways out (contact, back), not the switch the overlay's
  foot is, so a centred foot reads as the card's, not the form's. **Recommend: keep it centred**; say if it should
  match.
- No other: the band is the approved picture; the arrangement is the overlay's, already approved.

## 9. Tests (each new one seen failing by the named break)

Unit lane:
- `semantic.unit.test.ts`: `brand-surface` in `ROLES` (key parity, both themes); out of `COLOUR_TOKENS`. New
  `describe('the brand surface')`: per theme, its value is a `linear-gradient(120deg, …)` whose stops paint the
  approved steps (light #934791 0%, #5a2a59 60%, #3f1b3e 100%; dark #5a2a59 0%, #3f1b3e 55%, #260d25 100%); its one
  utility is `bg-brand-surface: background-image: var(--brand-surface);`; no `--color-brand-surface`.
  *Breaks:* drop the dark key (parity fails); change a stop to `spark-700`; add `--color-brand-surface` to `@theme`.
- `views/pageWays.unit.test.ts`: each view to its path, `next` kept when safe, dropped when it leaves the site.
  *Break:* map `forgot` to `/reset-password`; drop `nextSearch`.

Component lane:
- `authPages.component.test.tsx` (new):
  - *the band*: on `/login`, `/register`, `/forgot-password` (one `it.each`), `main` holds an `aria-hidden="true"`
    element with `bg-brand-surface` and no text, before the card. *Breaks:* remove `aria-hidden`; remove the band.
  - *sign-in, the overlay's arrangement*: «Forgot password?» follows the password field and precedes the submit
    (document order), its wrapper at the start (`self-start`); the foot «New to Masaha?» + «Create account» link
    after the submit, in a `p` with the top rule. *Breaks:* `self-end` back; the foot back to «No account?».
  - *Google's refusal on the page*: Google stubbed (as `inPlaceSignIn` does), `GOOGLE_LINK_NOT_ALLOWED`: the alert holds
    a «Forgot password?» link to `/forgot-password?next=%2Fabout`. *Break:* drop `linkRefusedAction` in `GoogleSignIn`.
  - *register*: «Sign in with this email» is a link with Button's outline variant (its `border` / outline classes, as
    `Button`'s variant writes them); the foot «Have an account?» + «Sign in» after the privacy line. *Break:* variant
    `link`.
- `authPages.component.test.tsx`, **changed by decision 5**: *"offers the privacy policy in one small line"* asserted
  the page's own line (`text-caption`, the exact text "Read the privacy policy"). The page now takes the overlay's
  line: it asserts the link to `/privacy`, `target="_blank"`, `rel` with `noopener`, its name with "(opens in a new
  tab)", the line's text `body-sm` — as strong as before, on the new line. No other existing case changes; the
  `next`-carrying cases stand as they are.
- `forgotPasswordPage.component.test.tsx` (new): *the steps on the page*: request → sent: the title «Check your email»
  (sentTitle), the sent message, the masked address, the resend, then «Use another email» as a button, which opens the
  empty form, focused, under «Forgot password». *Breaks:* the card's title fixed to `words.title`; the card rendering
  `LinkSent` again (outline, a different place).
- `ForgotPasswordCard.component.test.tsx`: its existing cases all stand unchanged (the card's contract is the same); one
  new: *the open link's line in the body, under its title*. *Break:* drop the paragraph in the steps' `linkOpen`.
- `SignInForm.component.test.tsx`, **strengthened, decision 5 / finding 234**: *"shows the way to a forgotten password
  … under the password"* adds the order (after the password field, before the submit) and the start (`self-start`).
  *Break:* `self-end`.
- `inPlaceSignIn.component.test.tsx` (new): «Forgot password?» at the field's start in the overlay too (the same
  check, through the dialog). *Break:* the overlay passing its own wrapper class. Its existing cases stand — the
  switches' hold while busy (N-1), the taken email's sign-in, Google's refusal — proving the move to ways changed no
  behaviour.

Where an assertion reads a class (`self-start`, `bg-brand-surface`, the outline variant), it is the only DOM trace of
a visual rule; the Chrome pass proves the look.

## 10. Review Focus (no planned test exercises)

- The band's real sizes and the card's overlap at 390, 768, 1024, 1440, in both themes; the card's edge on the band in
  dark (no contrast rule binds a non-interactive card's edge).
- `/change-password` with its sign-out header, and the reset page's long states (the form, done, the sign-in on the
  card) over the band.
- On the pages, the ways are links while a sign-in is under way (as today: the page's links were never held); a
  click navigates away mid-request, as before.
- The focus after the forgot page's step changes (request → sent) — unchanged from today; if it is lost to `body`, a
  finding, not a fix.
- English (LTR): the 120° gradient not mirrored, by decision (D4).

## 11. Commits (Conventional, subject ≤ 50, each with a body)

1. `feat(design-system): add the brand surface role` — tokens, utility, token test, foundation §4/§5.
2. `feat(auth): draw the brand band behind the focus shell` — `FocusLayout`, the band's test, foundation §9.
3. `refactor(auth): share the sign-in views by their ways` — `views/`, ways, `InPlaceSignIn`, `pageWays` + its test
   (no behaviour change; the overlay's tests prove it).
4. `feat(auth): give the pages the overlay's arrangement` — the two pages, `SignInForm` start (234), the copy, the
   page tests, the overlay's start test.
5. `refactor(auth): build the forgot card on its steps` — `ForgotPasswordCard`, `LinkSent`, (G1 `LinkOpen` if approved),
   their tests (233).
6. `docs(auth): record the pages' band and arrangement` — `auth.md` (Behaviour, Web decisions, Code map, History),
   findings 233, 234 resolved, the index.

`#PRNUM` in the docs, replaced with the PR number just before the push.

## 12. Verification (phase 2)

Through `node C:/dev/masaha/workspace/TASKS/IDENTITY/scripts/heavy.mjs c3 …`, one at a time, foreground, on the head:
`format:check`, `lint`, `typecheck`, `check:classes`, `check:links`, `check:conflicts`, `test:unit`,
`test:component`, `NODE_ENV=production npm run build`, `check:build`. **Not run:** `test:api` (no API change; CI runs
it). Each new test seen failing by its break first.
Chrome (API 3323, web 5323; the browser pane shown first): the five pages at 1440 and 390, ar / en, light / dark; the
sign-in over a space page once (the moved link); the forgot page to "sent"; axe on each page. Shots to
`C:\Users\basel\Downloads\c3-shots\`, curated, `<page>-<width>-<theme>-<lang>.png`. Servers stopped by PID, ports
checked free. Then push, PR (`open-pr`), CI green and `CLEAN`, `4_REPORT.md` (`final-report`). Never merge.

## 13. Decisions needed from the owner

1. **Approve the plan** (D1–D7 as built above, S1).
2. **G1 / S2** — `LinkOpen` without its stray `CardContent` (the overlay's link-open step loses a 20 px inset)?
   Recommend yes.
3. **G3** — the forgot page's foot stays centred? Recommend yes.
4. **S3** — record finding 235 (carry the email from register's «سجّل الدخول بهذا البريد» to `/login`)? Recommend
   record, not build.
5. **The copy key** — «جديد على مساحة؟» moved to `auth.signIn.newHere`, `auth.signIn.noAccount` removed. Recommend yes.

## Proposed alternatives

None against the decisions. One precision: the phone's card offset is not in the picture (drawn at 1440 only); 4 rem
into a 9 rem band is my reading of "overlapping it the same way" (about half the band, as 140 of 300). The 390
captures show it before the merge.
